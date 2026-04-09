import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

import { appConfig } from '@/lib/config';
import { createEmptyPersistedState } from '@/lib/defaults';
import type {
  PersistedState,
  SearchHistoryEntry,
  SecureSession,
  WeatherSnapshot,
} from '@/types/app';

const persistedStateKey = 'weather-app/persisted-state';

export const applyFreshnessToSnapshot = (
  snapshot: WeatherSnapshot,
  now = Date.now(),
) => ({
  ...snapshot,
  isStale: now - snapshot.fetchedAt > appConfig.cacheTtlMs,
});

export const loadPersistedState = async (): Promise<PersistedState> => {
  const rawState = await AsyncStorage.getItem(persistedStateKey);

  if (!rawState) {
    return createEmptyPersistedState();
  }

  const parsedState = JSON.parse(rawState) as PersistedState;
  const snapshots = Object.fromEntries(
    Object.entries(parsedState.snapshots ?? {}).map(([key, value]) => [
      key,
      applyFreshnessToSnapshot(value),
    ]),
  );

  return {
    ...createEmptyPersistedState(),
    ...parsedState,
    snapshots,
  };
};

export const savePersistedState = async (state: PersistedState) => {
  await AsyncStorage.setItem(persistedStateKey, JSON.stringify(state));
};

export const clearPersistedState = async () => {
  await AsyncStorage.removeItem(persistedStateKey);
};

export const loadSecureSession = async (): Promise<SecureSession | null> => {
  const credentials = await Keychain.getGenericPassword({
    service: appConfig.keychainService,
  });

  if (!credentials) {
    return null;
  }

  return JSON.parse(credentials.password) as SecureSession;
};

export const saveSecureSession = async (session: SecureSession) => {
  await Keychain.setGenericPassword(session.uid, JSON.stringify(session), {
    service: appConfig.keychainService,
  });
};

export const clearSecureSession = async () => {
  await Keychain.resetGenericPassword({
    service: appConfig.keychainService,
  });
};

export const mergeRecentSearches = (
  localSearches: SearchHistoryEntry[],
  remoteSearches: SearchHistoryEntry[],
  limit: number = appConfig.recentSearchLimit,
) => {
  const ordered = [...localSearches, ...remoteSearches].sort(
    (left, right) => right.lastViewedAt - left.lastViewedAt,
  );
  const uniqueEntries = new Map<string, SearchHistoryEntry>();

  ordered.forEach((entry) => {
    if (!uniqueEntries.has(entry.key)) {
      uniqueEntries.set(entry.key, entry);
    }
  });

  return Array.from(uniqueEntries.values()).slice(0, limit);
};

export const pruneSnapshots = (
  snapshots: Record<string, WeatherSnapshot>,
  retainKeys: (string | null | undefined)[],
  limit: number = appConfig.retainedSnapshotLimit,
) => {
  const keep = new Set(retainKeys.filter(Boolean) as string[]);
  const orderedSnapshots = Object.values(snapshots).sort(
    (left, right) => right.fetchedAt - left.fetchedAt,
  );

  orderedSnapshots.forEach((snapshot) => {
    if (keep.size < limit || keep.has(snapshot.key)) {
      keep.add(snapshot.key);
    }
  });

  return Object.fromEntries(
    Array.from(keep)
      .map((key) => [key, snapshots[key]] as const)
      .filter((entry): entry is [string, WeatherSnapshot] => Boolean(entry[1])),
  );
};
