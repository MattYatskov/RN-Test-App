import * as Location from 'expo-location';
import { create } from 'zustand';

import { appConfig } from '@/lib/config';
import { createDefaultPreferences } from '@/lib/defaults';
import {
  listenToAuthChanges,
  readCloudState,
  renewAnonymousSession,
  writeCloudState,
} from '@/lib/firebase';
import {
  clearPersistedState,
  clearSecureSession,
  loadPersistedState,
  loadSecureSession,
  mergeRecentSearches,
  savePersistedState,
  saveSecureSession,
} from '@/lib/storage';
import {
  convertSnapshotUnits,
  createCoordinatesKey,
  fetchWeatherSnapshot,
  searchCitySuggestions,
} from '@/lib/weather';
import type { CloudState, SnapshotTarget } from '@/types/app';
import {
  buildPersistedState,
  createRecentEntry,
  getErrorMessage,
  withSnapshotFallback,
} from '@/stores/app-store/helpers';
import type {
  AppStoreDependencies,
  AppStoreState,
} from '@/stores/app-store/types';
import { createBaseState } from '@/stores/app-store/types';

export type { AppStoreDependencies, AppStoreState } from '@/stores/app-store/types';
export { createBaseState } from '@/stores/app-store/types';

const defaultDependencies: AppStoreDependencies = {
  now: () => Date.now(),
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
  loadSecureSession,
  saveSecureSession,
  clearSecureSession,
  mergeRecentSearches,
  listenToAuthChanges,
  readCloudState,
  writeCloudState,
  renewAnonymousSession,
  searchCitySuggestions,
  fetchWeatherSnapshot,
  requestLocationPermission: async () => {
    const currentPermission = await Location.getForegroundPermissionsAsync();

    if (currentPermission.status === 'granted') {
      return 'granted';
    }

    const requestedPermission = await Location.requestForegroundPermissionsAsync();

    return requestedPermission.status === 'granted' ? 'granted' : 'denied';
  },
  getCurrentCoordinates: async () => {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
    };
  },
};

export const buildAppStore = (dependencies: AppStoreDependencies = defaultDependencies) =>
  create<AppStoreState>((set, get) => {
    const persistCurrentState = async () => {
      await dependencies.savePersistedState(buildPersistedState(get()));
    };

    const syncIfAvailable = async () => {
      const state = get();

      if (state.authUser && state.isOnline) {
        await state.syncCloudState();
      }
    };

    return {
      ...createBaseState(),
      bootstrap: async () => {
        try {
          const [persistedState, secureSession] = await Promise.all([
            dependencies.loadPersistedState(),
            dependencies.loadSecureSession(),
          ]);

          set((state) => ({
            ...state,
            snapshots: persistedState.snapshots,
            recentSearches: persistedState.recentSearches,
            currentLocationKey: persistedState.currentLocationKey,
            preferences: {
              ...createDefaultPreferences(),
              ...persistedState.preferences,
            },
            secureSession,
            isHydrated: true,
            bootstrapError: null,
          }));
        } catch (error) {
          set((state) => ({
            ...state,
            isHydrated: true,
            bootstrapError: getErrorMessage(error),
          }));
        }

        return dependencies.listenToAuthChanges(
          async (authUser) => {
            set((state) => ({
              ...state,
              authUser,
              authInitialized: true,
              authError: null,
              bootstrapError: null,
            }));

            const secureSession = {
              uid: authUser.uid,
              storedAt: dependencies.now(),
            };

            await dependencies.saveSecureSession(secureSession);
            set((state) => ({
              ...state,
              secureSession,
            }));

            if (get().isOnline) {
              await get().hydrateCloudState(authUser.uid);
            }
          },
          (error) => {
            set((state) => ({
              ...state,
              authInitialized: true,
              authError: getErrorMessage(error),
              syncStatus: 'error',
            }));
          },
        );
      },
      setOnlineStatus: async (isOnline) => {
        const wasOnline = get().isOnline;

        set((state) => ({
          ...state,
          isOnline,
        }));

        if (isOnline && !wasOnline && get().authUser) {
          await get().hydrateCloudState(get().authUser!.uid);
        }
      },
      searchCities: async (query) => {
        const trimmed = query.trim();

        if (!trimmed) {
          set((state) => ({
            ...state,
            searchStatus: 'idle',
            searchError: 'Type a city name to search.',
            searchResults: [],
          }));

          return [];
        }

        if (!get().isOnline) {
          set((state) => ({
            ...state,
            searchStatus: 'error',
            searchError:
              'City search needs an internet connection. You can still open saved cities below.',
            searchResults: [],
          }));

          return [];
        }

        set((state) => ({
          ...state,
          searchStatus: 'loading',
          searchError: null,
        }));

        try {
          const results = await dependencies.searchCitySuggestions(trimmed);

          set((state) => ({
            ...state,
            searchStatus: 'success',
            searchResults: results,
          }));

          return results;
        } catch (error) {
          set((state) => ({
            ...state,
            searchStatus: 'error',
            searchError: getErrorMessage(error),
            searchResults: [],
          }));

          return [];
        }
      },
      loadLocationWeather: async ({ refresh = false } = {}) => {
        const state = get();
        const currentSnapshot = state.currentLocationKey
          ? state.snapshots[state.currentLocationKey]
          : null;

        if (currentSnapshot && !currentSnapshot.isStale && !refresh) {
          set((store) => ({
            ...store,
            selectedKey: currentSnapshot.key,
            weatherStatus: 'success',
            errorMessage: null,
          }));

          return currentSnapshot;
        }

        if (!state.isOnline && currentSnapshot) {
          const staleSnapshot = withSnapshotFallback(currentSnapshot);

          set((store) => ({
            ...store,
            snapshots: {
              ...store.snapshots,
              [staleSnapshot.key]: staleSnapshot,
            },
            selectedKey: staleSnapshot.key,
            weatherStatus: 'success',
            busyKey: null,
            errorMessage: 'Showing cached local weather while offline.',
          }));

          await persistCurrentState();
          return staleSnapshot;
        }

        set((store) => ({
          ...store,
          weatherStatus:
            currentSnapshot && refresh ? 'refreshing' : 'loading',
          busyKey: currentSnapshot?.key ?? 'location',
          errorMessage: null,
        }));

        try {
          const permissionState = await dependencies.requestLocationPermission();

          set((store) => ({
            ...store,
            permissionState,
          }));

          if (permissionState !== 'granted') {
            set((store) => ({
              ...store,
              busyKey: null,
              weatherStatus: currentSnapshot ? 'success' : 'error',
              errorMessage: currentSnapshot
                ? 'Location access is off, so the last cached local weather is still in view.'
                : 'Location permission is needed to fetch your local weather.',
            }));

            return currentSnapshot;
          }

          const coordinates = await dependencies.getCurrentCoordinates();
          const snapshotTarget: SnapshotTarget = {
            key: createCoordinatesKey(coordinates.lat, coordinates.lon),
            label: 'Current location',
            lat: coordinates.lat,
            lon: coordinates.lon,
            source: 'location',
          };
          const snapshot = await dependencies.fetchWeatherSnapshot(
            snapshotTarget,
            get().preferences.temperatureUnit,
          );

          set((store) => ({
            ...store,
            snapshots: {
              ...store.snapshots,
              [snapshot.key]: snapshot,
            },
            currentLocationKey: snapshot.key,
            selectedKey: snapshot.key,
            weatherStatus: 'success',
            busyKey: null,
            errorMessage: null,
          }));

          await persistCurrentState();
          return snapshot;
        } catch (error) {
          if (currentSnapshot) {
            const staleSnapshot = withSnapshotFallback(currentSnapshot);

            set((store) => ({
              ...store,
              snapshots: {
                ...store.snapshots,
                [staleSnapshot.key]: staleSnapshot,
              },
              selectedKey: staleSnapshot.key,
              weatherStatus: 'success',
              busyKey: null,
              errorMessage:
                'The latest location update failed, so cached weather is still available.',
            }));

            await persistCurrentState();
            return staleSnapshot;
          }

          set((store) => ({
            ...store,
            weatherStatus: 'error',
            busyKey: null,
            errorMessage: getErrorMessage(error),
          }));

          return null;
        }
      },
      loadCityWeather: async (target, { refresh = false } = {}) => {
        const cachedSnapshot = get().snapshots[target.key];

        if (cachedSnapshot && !cachedSnapshot.isStale && !refresh) {
          set((state) => ({
            ...state,
            selectedKey: cachedSnapshot.key,
            weatherStatus: 'success',
            errorMessage: null,
          }));

          return cachedSnapshot;
        }

        if (!get().isOnline && cachedSnapshot) {
          const staleSnapshot = withSnapshotFallback(cachedSnapshot);

          set((state) => ({
            ...state,
            snapshots: {
              ...state.snapshots,
              [staleSnapshot.key]: staleSnapshot,
            },
            selectedKey: staleSnapshot.key,
            weatherStatus: 'success',
            busyKey: null,
            errorMessage: 'Showing cached city weather while offline.',
          }));

          await persistCurrentState();
          return staleSnapshot;
        }

        if (!get().isOnline && !cachedSnapshot) {
          set((state) => ({
            ...state,
            weatherStatus: 'error',
            busyKey: null,
            errorMessage:
              'This city is not cached yet, so an internet connection is needed.',
          }));

          throw new Error(
            'This city is not cached yet, so an internet connection is needed.',
          );
        }

        set((state) => ({
          ...state,
          selectedKey: target.key,
          weatherStatus: cachedSnapshot && refresh ? 'refreshing' : 'loading',
          busyKey: target.key,
          errorMessage: null,
        }));

        try {
          const snapshot = await dependencies.fetchWeatherSnapshot(
            target,
            get().preferences.temperatureUnit,
          );
          const recentEntry = createRecentEntry(snapshot, dependencies.now());

          set((state) => ({
            ...state,
            snapshots: {
              ...state.snapshots,
              [snapshot.key]: snapshot,
            },
            recentSearches: dependencies.mergeRecentSearches(
              [recentEntry],
              state.recentSearches,
              appConfig.recentSearchLimit,
            ),
            selectedKey: snapshot.key,
            weatherStatus: 'success',
            busyKey: null,
            errorMessage: null,
          }));

          await persistCurrentState();
          await syncIfAvailable();
          return snapshot;
        } catch (error) {
          if (cachedSnapshot) {
            const staleSnapshot = withSnapshotFallback(cachedSnapshot);

            set((state) => ({
              ...state,
              snapshots: {
                ...state.snapshots,
                [staleSnapshot.key]: staleSnapshot,
              },
              selectedKey: staleSnapshot.key,
              weatherStatus: 'success',
              busyKey: null,
              errorMessage:
                'The latest city refresh failed, so cached weather is still in view.',
            }));

            await persistCurrentState();
            return staleSnapshot;
          }

          set((state) => ({
            ...state,
            weatherStatus: 'error',
            busyKey: null,
            errorMessage: getErrorMessage(error),
          }));

          throw error;
        }
      },
      ensureSnapshot: async (target) => {
        const cachedSnapshot = get().snapshots[target.key];

        if (cachedSnapshot) {
          set((state) => ({
            ...state,
            selectedKey: cachedSnapshot.key,
            weatherStatus: 'success',
            errorMessage: null,
          }));

          return cachedSnapshot;
        }

        return get().loadCityWeather(target);
      },
      hydrateCloudState: async (uid) => {
        if (!get().isOnline) {
          return;
        }

        set((state) => ({
          ...state,
          syncStatus: 'syncing',
        }));

        try {
          const cloudState = await dependencies.readCloudState(uid);

          if (!cloudState) {
            await get().syncCloudState();
            return;
          }

          const localPreferences = get().preferences;
          const shouldUseCloudPreferences =
            (cloudState.preferences.lastSyncAt ?? 0) >
            (localPreferences.lastSyncAt ?? 0);

          set((state) => ({
            ...state,
            preferences: shouldUseCloudPreferences
              ? cloudState.preferences
              : state.preferences,
            recentSearches: dependencies.mergeRecentSearches(
              state.recentSearches,
              cloudState.recentSearches,
              appConfig.recentSearchLimit,
            ),
            syncStatus: 'ready',
          }));

          await persistCurrentState();
        } catch (error) {
          set((state) => ({
            ...state,
            syncStatus: 'error',
            errorMessage: getErrorMessage(error),
          }));
        }
      },
      syncCloudState: async () => {
        const state = get();

        if (!state.authUser || !state.isOnline) {
          return;
        }

        set((store) => ({
          ...store,
          syncStatus: 'syncing',
        }));

        const syncedAt = dependencies.now();
        const cloudState: CloudState = {
          preferences: {
            ...state.preferences,
            lastSyncAt: syncedAt,
          },
          recentSearches: state.recentSearches,
          updatedAt: syncedAt,
        };

        try {
          await dependencies.writeCloudState(state.authUser.uid, cloudState);

          set((store) => ({
            ...store,
            preferences: cloudState.preferences,
            syncStatus: 'ready',
          }));

          await persistCurrentState();
        } catch (error) {
          set((store) => ({
            ...store,
            syncStatus: 'error',
            errorMessage: getErrorMessage(error),
          }));
        }
      },
      updateTemperatureUnit: async (unit) => {
        if (unit === get().preferences.temperatureUnit) {
          return;
        }

        set((state) => ({
          ...state,
          preferences: {
            ...state.preferences,
            temperatureUnit: unit,
            lastSyncAt: dependencies.now(),
          },
          snapshots: Object.fromEntries(
            Object.entries(state.snapshots).map(([key, snapshot]) => [
              key,
              convertSnapshotUnits(snapshot, unit),
            ]),
          ),
        }));

        await persistCurrentState();
        await syncIfAvailable();
      },
      updateWindUnit: async (unit) => {
        set((state) => ({
          ...state,
          preferences: {
            ...state.preferences,
            windUnit: unit,
            lastSyncAt: dependencies.now(),
          },
        }));

        await persistCurrentState();
        await syncIfAvailable();
      },
      updateLandingMode: async (mode) => {
        set((state) => ({
          ...state,
          preferences: {
            ...state.preferences,
            defaultLanding: mode,
            lastSyncAt: dependencies.now(),
          },
        }));

        await persistCurrentState();
        await syncIfAvailable();
      },
      clearLocalCache: async () => {
        set((state) => ({
          ...state,
          snapshots: {},
          currentLocationKey: null,
          selectedKey: null,
          errorMessage: null,
          weatherStatus: 'idle',
          busyKey: null,
        }));

        await persistCurrentState();
      },
      renewSession: async () => {
        set((state) => ({
          ...state,
          syncStatus: 'syncing',
        }));

        await dependencies.clearSecureSession();
        await dependencies.renewAnonymousSession();
      },
      clearSearchResults: () => {
        set((state) => ({
          ...state,
          searchResults: [],
          searchStatus: 'idle',
          searchError: null,
        }));
      },
    };
  });

export const useAppStore = buildAppStore();
