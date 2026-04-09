import { openWeatherApiKey } from '@/lib/config';
import type { SearchSuggestion, SnapshotTarget, TemperatureUnit } from '@/types/app';

import type {
  CurrentWeatherResponse,
  ForecastResponse,
  GeocodeResponse,
} from './api-types';
import { convertSnapshotUnits } from './converters';
import { apiRoot, createCoordinatesKey, getWeatherIconUrl, requestJson } from './helpers';
import { buildForecastEntries, normalizeWeatherSnapshot } from './mappers';

export const searchCitySuggestions = async (query: string) => {
  const trimmed = query.trim();

  if (!trimmed) {
    return [] as SearchSuggestion[];
  }

  const url = new URL(`${apiRoot}/geo/1.0/direct`);
  url.searchParams.set('q', trimmed);
  url.searchParams.set('limit', '5');
  url.searchParams.set('appid', openWeatherApiKey);

  const results = await requestJson<GeocodeResponse>(url.toString());

  if (!results.length) {
    throw new Error('No city matched that search.');
  }

  return results.map((result) => ({
    key: createCoordinatesKey(result.lat, result.lon),
    label: [result.name, result.state, result.country].filter(Boolean).join(', '),
    country: result.country,
    lat: result.lat,
    lon: result.lon,
    source: 'search' as const,
  }));
};

export const fetchWeatherSnapshot = async (
  target: SnapshotTarget,
  unitSystem: TemperatureUnit,
) => {
  const currentUrl = new URL(`${apiRoot}/data/2.5/weather`);
  currentUrl.searchParams.set('lat', `${target.lat}`);
  currentUrl.searchParams.set('lon', `${target.lon}`);
  currentUrl.searchParams.set('appid', openWeatherApiKey);
  currentUrl.searchParams.set('units', unitSystem);

  const forecastUrl = new URL(`${apiRoot}/data/2.5/forecast`);
  forecastUrl.searchParams.set('lat', `${target.lat}`);
  forecastUrl.searchParams.set('lon', `${target.lon}`);
  forecastUrl.searchParams.set('appid', openWeatherApiKey);
  forecastUrl.searchParams.set('units', unitSystem);

  const [current, forecast] = await Promise.all([
    requestJson<CurrentWeatherResponse>(currentUrl.toString()),
    requestJson<ForecastResponse>(forecastUrl.toString()),
  ]);

  return normalizeWeatherSnapshot(target, unitSystem, current, forecast);
};

export {
  buildForecastEntries,
  convertSnapshotUnits,
  createCoordinatesKey,
  getWeatherIconUrl,
  normalizeWeatherSnapshot,
};
