import type {
  ForecastEntry,
  SnapshotTarget,
  TemperatureUnit,
  WeatherSnapshot,
} from '@/types/app';

import type { CurrentWeatherResponse, ForecastResponse } from './api-types';
import { createDateKey, titleCase } from './helpers';

export const buildForecastEntries = (
  records: ForecastResponse['list'],
  timezoneOffset: number,
) => {
  const groupedRecords = new Map<string, ForecastResponse['list']>();

  records.forEach((record) => {
    const key = createDateKey(record.dt, timezoneOffset);
    const bucket = groupedRecords.get(key) ?? [];
    groupedRecords.set(key, [...bucket, record]);
  });

  return Array.from(groupedRecords.entries())
    .slice(0, 5)
    .map(([key, bucket]): ForecastEntry => {
      const pivot = bucket[Math.floor(bucket.length / 2)] ?? bucket[0];

      return {
        key,
        timestamp: pivot.dt,
        minTemperature: Math.min(...bucket.map((entry) => entry.main.temp_min)),
        maxTemperature: Math.max(...bucket.map((entry) => entry.main.temp_max)),
        humidity: pivot.main.humidity,
        windSpeed: pivot.wind.speed,
        precipitationChance: Math.round((pivot.pop ?? 0) * 100),
        condition: titleCase(pivot.weather[0]?.main ?? 'Clear'),
        conditionDescription: titleCase(
          pivot.weather[0]?.description ?? 'Clear sky',
        ),
        iconCode: pivot.weather[0]?.icon ?? '01d',
      };
    });
};

export const normalizeWeatherSnapshot = (
  target: SnapshotTarget,
  unitSystem: TemperatureUnit,
  current: CurrentWeatherResponse,
  forecast: ForecastResponse,
): WeatherSnapshot => {
  const timezoneOffset = current.timezone ?? forecast.city.timezone ?? 0;

  return {
    key: target.key,
    label:
      current.name && current.sys.country
        ? `${current.name}, ${current.sys.country}`
        : target.label,
    country: current.sys.country ?? target.country,
    coordinates: {
      lat: current.coord.lat,
      lon: current.coord.lon,
    },
    current: {
      timestamp: current.dt,
      temperature: current.main.temp,
      feelsLike: current.main.feels_like,
      humidity: current.main.humidity,
      windSpeed: current.wind.speed,
      pressure: current.main.pressure,
      visibility: current.visibility,
      cloudCover: current.clouds.all,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      condition: titleCase(current.weather[0]?.main ?? 'Clear'),
      conditionDescription: titleCase(
        current.weather[0]?.description ?? 'Clear sky',
      ),
      iconCode: current.weather[0]?.icon ?? '01d',
    },
    forecast: buildForecastEntries(forecast.list, timezoneOffset),
    fetchedAt: Date.now(),
    isStale: false,
    source: target.source,
    timezoneOffset,
    unitSystem,
  };
};
