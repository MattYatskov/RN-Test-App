import type { SnapshotSource, TemperatureUnit } from './enums';
import type { Coordinates } from './location';

export interface CurrentConditions {
  timestamp: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  cloudCover: number;
  sunrise: number;
  sunset: number;
  condition: string;
  conditionDescription: string;
  iconCode: string;
}

export interface ForecastEntry {
  key: string;
  timestamp: number;
  minTemperature: number;
  maxTemperature: number;
  humidity: number;
  windSpeed: number;
  precipitationChance: number;
  condition: string;
  conditionDescription: string;
  iconCode: string;
}

export interface WeatherSnapshot {
  key: string;
  label: string;
  country?: string;
  coordinates: Coordinates;
  current: CurrentConditions;
  forecast: ForecastEntry[];
  fetchedAt: number;
  isStale: boolean;
  source: SnapshotSource;
  timezoneOffset: number;
  unitSystem: TemperatureUnit;
}
