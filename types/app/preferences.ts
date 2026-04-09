import type { LandingMode, TemperatureUnit, WindUnit } from './enums';

export interface UserPreferences {
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
  defaultLanding: LandingMode;
  lastSyncAt: number | null;
}
