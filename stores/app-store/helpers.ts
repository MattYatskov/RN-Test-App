import { appConfig } from '@/lib/config';
import { pruneSnapshots } from '@/lib/storage';
import type { SearchHistoryEntry, WeatherSnapshot } from '@/types/app';

import type { AppStoreState } from './types';

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong.';

export const buildPersistedState = (state: AppStoreState) => ({
  snapshots: pruneSnapshots(
    state.snapshots,
    [
      state.currentLocationKey,
      state.selectedKey,
      ...state.recentSearches.map((entry) => entry.key),
    ],
    appConfig.retainedSnapshotLimit,
  ),
  recentSearches: state.recentSearches,
  preferences: state.preferences,
  currentLocationKey: state.currentLocationKey,
});

export const createRecentEntry = (
  snapshot: WeatherSnapshot,
  now: number,
): SearchHistoryEntry => ({
  key: snapshot.key,
  label: snapshot.label,
  country: snapshot.country,
  lat: snapshot.coordinates.lat,
  lon: snapshot.coordinates.lon,
  source: 'search',
  lastViewedAt: now,
});

export const withSnapshotFallback = (snapshot: WeatherSnapshot) => ({
  ...snapshot,
  isStale: true,
});
