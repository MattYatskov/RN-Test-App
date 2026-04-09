import type { TemperatureUnit, WindUnit } from '@/types/app';

const convertMilesPerHourToMetersPerSecond = (value: number) =>
  value / 2.2369362921;

const createOffsetDate = (timestamp: number, timezoneOffset: number) =>
  new Date((timestamp + timezoneOffset) * 1000);

export const formatTemperature = (value: number, unit: TemperatureUnit) => {
  return `${Math.round(value)}°${unit === 'metric' ? 'C' : 'F'}`;
};

export const formatWindSpeed = (
  value: number,
  unit: WindUnit,
  currentUnit: TemperatureUnit,
) => {
  const baseMetersPerSecond =
    currentUnit === 'imperial'
      ? convertMilesPerHourToMetersPerSecond(value)
      : value;

  if (unit === 'mps') {
    return `${baseMetersPerSecond.toFixed(baseMetersPerSecond < 10 ? 1 : 0)} m/s`;
  }

  if (unit === 'kph') {
    return `${Math.round(baseMetersPerSecond * 3.6)} km/h`;
  }

  return `${Math.round(baseMetersPerSecond * 2.2369362921)} mph`;
};

export const formatDayLabel = (timestamp: number, timezoneOffset: number) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(createOffsetDate(timestamp, timezoneOffset));

export const formatClock = (timestamp: number, timezoneOffset: number) =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(createOffsetDate(timestamp, timezoneOffset));

export const formatLongDate = (timestamp: number, timezoneOffset: number) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(createOffsetDate(timestamp, timezoneOffset));

export const formatLastUpdated = (timestamp: number) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));

export const formatVisibility = (meters: number) => `${(meters / 1000).toFixed(1)} km`;

export const formatPressure = (value: number) => `${value} hPa`;

export const formatPercentage = (value: number) => `${Math.round(value)}%`;

export const formatSyncMoment = (timestamp: number | null) => {
  if (!timestamp) {
    return 'Not synced yet';
  }

  return formatLastUpdated(timestamp);
};

export const formatShortUid = (uid: string) => `${uid.slice(0, 8)}...${uid.slice(-4)}`;
