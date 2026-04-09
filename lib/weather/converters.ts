import type { TemperatureUnit, WeatherSnapshot } from '@/types/app';

const convertTemperature = (
  value: number,
  nextUnit: TemperatureUnit,
  currentUnit: TemperatureUnit,
) => {
  if (nextUnit === currentUnit) {
    return value;
  }

  if (nextUnit === 'imperial') {
    return (value * 9) / 5 + 32;
  }

  return ((value - 32) * 5) / 9;
};

const convertWind = (
  value: number,
  nextUnit: TemperatureUnit,
  currentUnit: TemperatureUnit,
) => {
  if (nextUnit === currentUnit) {
    return value;
  }

  if (nextUnit === 'imperial') {
    return value * 2.2369362921;
  }

  return value / 2.2369362921;
};

export const convertSnapshotUnits = (
  snapshot: WeatherSnapshot,
  nextUnit: TemperatureUnit,
) => {
  if (snapshot.unitSystem === nextUnit) {
    return snapshot;
  }

  return {
    ...snapshot,
    unitSystem: nextUnit,
    current: {
      ...snapshot.current,
      temperature: convertTemperature(
        snapshot.current.temperature,
        nextUnit,
        snapshot.unitSystem,
      ),
      feelsLike: convertTemperature(
        snapshot.current.feelsLike,
        nextUnit,
        snapshot.unitSystem,
      ),
      windSpeed: convertWind(
        snapshot.current.windSpeed,
        nextUnit,
        snapshot.unitSystem,
      ),
    },
    forecast: snapshot.forecast.map((entry) => ({
      ...entry,
      minTemperature: convertTemperature(
        entry.minTemperature,
        nextUnit,
        snapshot.unitSystem,
      ),
      maxTemperature: convertTemperature(
        entry.maxTemperature,
        nextUnit,
        snapshot.unitSystem,
      ),
      windSpeed: convertWind(entry.windSpeed, nextUnit, snapshot.unitSystem),
    })),
  };
};
