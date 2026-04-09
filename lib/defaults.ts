import type { PersistedState, UserPreferences } from '@/types/app';

export const createDefaultPreferences = (): UserPreferences => ({
  temperatureUnit: 'metric',
  windUnit: 'kph',
  defaultLanding: 'location',
  lastSyncAt: null,
});

export const createEmptyPersistedState = (): PersistedState => ({
  snapshots: {},
  recentSearches: [],
  preferences: createDefaultPreferences(),
  currentLocationKey: null,
});
