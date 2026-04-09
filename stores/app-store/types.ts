import type {
  AuthUser,
  PermissionState,
  RequestStatus,
  SearchHistoryEntry,
  SearchSuggestion,
  SecureSession,
  SyncStatus,
  UserPreferences,
  WeatherSnapshot,
} from '@/types/app';
import { createDefaultPreferences } from '@/lib/defaults';
import type {
  clearPersistedState,
  clearSecureSession,
  loadPersistedState,
  loadSecureSession,
  mergeRecentSearches,
  savePersistedState,
  saveSecureSession,
} from '@/lib/storage';
import type {
  fetchWeatherSnapshot,
  searchCitySuggestions,
} from '@/lib/weather';
import type {
  listenToAuthChanges,
  readCloudState,
  renewAnonymousSession,
  writeCloudState,
} from '@/lib/firebase';

export interface AppStoreData {
  authUser: AuthUser | null;
  secureSession: SecureSession | null;
  authInitialized: boolean;
  authError: string | null;
  isHydrated: boolean;
  isOnline: boolean;
  permissionState: PermissionState;
  weatherStatus: RequestStatus;
  searchStatus: RequestStatus;
  syncStatus: SyncStatus;
  errorMessage: string | null;
  searchError: string | null;
  bootstrapError: string | null;
  busyKey: string | null;
  snapshots: Record<string, WeatherSnapshot>;
  recentSearches: SearchHistoryEntry[];
  searchResults: SearchSuggestion[];
  currentLocationKey: string | null;
  selectedKey: string | null;
  preferences: UserPreferences;
}

export interface AppStoreActions {
  bootstrap: () => Promise<() => void>;
  setOnlineStatus: (isOnline: boolean) => Promise<void>;
  searchCities: (query: string) => Promise<SearchSuggestion[]>;
  loadLocationWeather: (options?: { refresh?: boolean }) => Promise<WeatherSnapshot | null>;
  loadCityWeather: (
    target: SearchSuggestion,
    options?: { refresh?: boolean },
  ) => Promise<WeatherSnapshot>;
  ensureSnapshot: (target: SearchSuggestion) => Promise<WeatherSnapshot>;
  hydrateCloudState: (uid: string) => Promise<void>;
  syncCloudState: () => Promise<void>;
  updateTemperatureUnit: (unit: UserPreferences['temperatureUnit']) => Promise<void>;
  updateWindUnit: (unit: UserPreferences['windUnit']) => Promise<void>;
  updateLandingMode: (mode: UserPreferences['defaultLanding']) => Promise<void>;
  clearLocalCache: () => Promise<void>;
  renewSession: () => Promise<void>;
  clearSearchResults: () => void;
}

export interface AppStoreDependencies {
  now: () => number;
  loadPersistedState: typeof loadPersistedState;
  savePersistedState: typeof savePersistedState;
  clearPersistedState: typeof clearPersistedState;
  loadSecureSession: typeof loadSecureSession;
  saveSecureSession: typeof saveSecureSession;
  clearSecureSession: typeof clearSecureSession;
  mergeRecentSearches: typeof mergeRecentSearches;
  listenToAuthChanges: typeof listenToAuthChanges;
  readCloudState: typeof readCloudState;
  writeCloudState: typeof writeCloudState;
  renewAnonymousSession: typeof renewAnonymousSession;
  searchCitySuggestions: typeof searchCitySuggestions;
  fetchWeatherSnapshot: typeof fetchWeatherSnapshot;
  requestLocationPermission: () => Promise<PermissionState>;
  getCurrentCoordinates: () => Promise<{ lat: number; lon: number }>;
}

export type AppStoreState = AppStoreData & AppStoreActions;

export const createBaseState = (): AppStoreData => ({
  authUser: null,
  secureSession: null,
  authInitialized: false,
  authError: null,
  isHydrated: false,
  isOnline: true,
  permissionState: 'undetermined',
  weatherStatus: 'idle',
  searchStatus: 'idle',
  syncStatus: 'idle',
  errorMessage: null,
  searchError: null,
  bootstrapError: null,
  busyKey: null,
  snapshots: {},
  recentSearches: [],
  searchResults: [],
  currentLocationKey: null,
  selectedKey: null,
  preferences: createDefaultPreferences(),
});
