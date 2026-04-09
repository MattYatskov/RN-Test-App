import {
  buildForecastEntries,
  convertSnapshotUnits,
  createCoordinatesKey,
} from '@/lib/weather';
import type { WeatherSnapshot } from '@/types/app';

describe('weather helpers', () => {
  it('creates stable keys from coordinates', () => {
    expect(createCoordinatesKey(41.72234, 44.79255)).toBe('coords:41.72,44.79');
  });

  it('groups forecast records into daily cards', () => {
    const forecast = buildForecastEntries(
      [
        {
          dt: 1704067200,
          main: {
            temp: 14,
            temp_min: 12,
            temp_max: 15,
            humidity: 68,
          },
          weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
          wind: { speed: 3 },
          pop: 0.2,
        },
        {
          dt: 1704078000,
          main: {
            temp: 16,
            temp_min: 13,
            temp_max: 18,
            humidity: 58,
          },
          weather: [{ main: 'Clouds', description: 'broken clouds', icon: '04d' }],
          wind: { speed: 4 },
          pop: 0.4,
        },
        {
          dt: 1704153600,
          main: {
            temp: 9,
            temp_min: 7,
            temp_max: 10,
            humidity: 74,
          },
          weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }],
          wind: { speed: 6 },
          pop: 0.7,
        },
      ],
      0,
    );

    expect(forecast).toHaveLength(2);
    expect(forecast[0]).toMatchObject({
      minTemperature: 12,
      maxTemperature: 18,
      precipitationChance: 40,
    });
  });

  it('converts cached snapshots between metric and imperial units', () => {
    const snapshot: WeatherSnapshot = {
      key: 'coords:41.72,44.79',
      label: 'Tbilisi, GE',
      country: 'GE',
      coordinates: { lat: 41.72, lon: 44.79 },
      current: {
        timestamp: 1700000000,
        temperature: 20,
        feelsLike: 19,
        humidity: 63,
        windSpeed: 5,
        pressure: 1012,
        visibility: 10000,
        cloudCover: 10,
        sunrise: 1700001000,
        sunset: 1700039000,
        condition: 'Clear',
        conditionDescription: 'Clear Sky',
        iconCode: '01d',
      },
      forecast: [
        {
          key: '2026-04-10',
          timestamp: 1700086400,
          minTemperature: 12,
          maxTemperature: 22,
          humidity: 55,
          windSpeed: 4,
          precipitationChance: 12,
          condition: 'Clear',
          conditionDescription: 'Clear Sky',
          iconCode: '01d',
        },
      ],
      fetchedAt: 1700005000000,
      isStale: false,
      source: 'search',
      timezoneOffset: 0,
      unitSystem: 'metric',
    };

    const converted = convertSnapshotUnits(snapshot, 'imperial');

    expect(converted.unitSystem).toBe('imperial');
    expect(converted.current.temperature).toBeCloseTo(68);
    expect(converted.current.windSpeed).toBeCloseTo(11.1846);
  });
});
