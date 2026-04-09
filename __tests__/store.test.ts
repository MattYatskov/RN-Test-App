import { buildAppStore } from '@/stores/use-app-store';
import type { AppStoreDependencies, AppStoreState } from '@/stores/use-app-store';
import type {
  SearchSuggestion,
  SecureSession,
  SnapshotTarget,
  TemperatureUnit,
  WeatherSnapshot,
} from '@/types/app';

jest.mock('@/lib/firebase', () => ({
  listenToAuthChanges: jest.fn(),
  readCloudState: jest.fn(),
  renewAnonymousSession: jest.fn(),
  writeCloudState: jest.fn(),
}));

const createSnapshot = (): WeatherSnapshot => ({
  key: 'coords:41.72,44.79',
  label: 'Tbilisi, GE',
  country: 'GE',
  coordinates: { lat: 41.72, lon: 44.79 },
  current: {
    timestamp: 1700000000,
    temperature: 20,
    feelsLike: 19,
    humidity: 60,
    windSpeed: 5,
    pressure: 1014,
    visibility: 10000,
    cloudCover: 5,
    sunrise: 1700001000,
    sunset: 1700039000,
    condition: 'Clear',
    conditionDescription: 'Clear Sky',
    iconCode: '01d',
  },
  forecast: [],
  fetchedAt: 1700005000000,
  isStale: false,
  source: 'search',
  timezoneOffset: 0,
  unitSystem: 'metric',
});

const createDependencies = (): jest.Mocked<AppStoreDependencies> => ({
  now: jest.fn(() => 1700010000000),
  loadPersistedState: jest.fn(async () => ({
    snapshots: {},
    recentSearches: [],
    preferences: {
      temperatureUnit: 'metric' as const,
      windUnit: 'kph' as const,
      defaultLanding: 'location' as const,
      lastSyncAt: null,
    },
    currentLocationKey: null,
  })),
  savePersistedState: jest.fn(async (_state) => undefined),
  clearPersistedState: jest.fn(async () => undefined),
  loadSecureSession: jest.fn(async () => null as SecureSession | null),
  saveSecureSession: jest.fn(async (_session) => undefined),
  clearSecureSession: jest.fn(async () => undefined),
  mergeRecentSearches: jest.fn((local, remote) => [...local, ...remote]),
  listenToAuthChanges: jest.fn((onUser, _onError) => {
    void onUser({
      uid: 'auth-uid',
      isAnonymous: true,
      initialized: true,
    });
    return jest.fn();
  }),
  readCloudState: jest.fn(async (_uid) => null),
  writeCloudState: jest.fn(async (_uid, _state) => undefined),
  renewAnonymousSession: jest.fn(async () => undefined),
  searchCitySuggestions: jest.fn(async (_query) => [] as SearchSuggestion[]),
  fetchWeatherSnapshot: jest.fn(
    async (_target: SnapshotTarget, _unitSystem: TemperatureUnit) =>
      createSnapshot(),
  ),
  requestLocationPermission: jest.fn(async () => 'granted'),
  getCurrentCoordinates: jest.fn(async () => ({ lat: 41.72, lon: 44.79 })),
});

describe('app store', () => {
  it('hydrates local state and starts anonymous auth during bootstrap', async () => {
    const dependencies = createDependencies();
    dependencies.loadSecureSession.mockResolvedValue({
      uid: 'secure-uid',
      storedAt: 1700009000000,
    });

    const store = buildAppStore(dependencies);
    const cleanup = await store.getState().bootstrap();

    await Promise.resolve();

    expect(store.getState().isHydrated).toBe(true);
    expect(store.getState().authUser?.uid).toBe('auth-uid');
    expect(store.getState().secureSession?.uid).toBe('auth-uid');
    expect(dependencies.saveSecureSession).toHaveBeenCalled();
    expect(typeof cleanup).toBe('function');
  });

  it('stores firebase auth setup failures without marking local bootstrap as failed', async () => {
    const dependencies = createDependencies();
    dependencies.listenToAuthChanges.mockImplementation((_onUser, onError) => {
      onError(new Error('Firebase: Error (auth/configuration-not-found).'));
      return jest.fn();
    });

    const store = buildAppStore(dependencies);

    await store.getState().bootstrap();

    expect(store.getState().isHydrated).toBe(true);
    expect(store.getState().authInitialized).toBe(true);
    expect(store.getState().bootstrapError).toBeNull();
    expect(store.getState().authError).toBe(
      'Firebase: Error (auth/configuration-not-found).',
    );
  });

  it('loads a city snapshot and pushes it into recent searches', async () => {
    const dependencies = createDependencies();
    const store = buildAppStore(dependencies);
    const target: SearchSuggestion = {
      key: 'coords:41.72,44.79',
      label: 'Tbilisi, GE',
      country: 'GE',
      lat: 41.72,
      lon: 44.79,
      source: 'search',
    };

    await store.getState().loadCityWeather(target);

    expect(store.getState().snapshots[target.key]).toBeDefined();
    expect(store.getState().recentSearches[0]?.key).toBe(target.key);
    expect(dependencies.savePersistedState).toHaveBeenCalled();
  });

  it('converts cached snapshots when the temperature unit changes', async () => {
    const dependencies = createDependencies();
    const store = buildAppStore(dependencies);
    const snapshot = createSnapshot();

    store.setState({
      snapshots: {
        [snapshot.key]: snapshot,
      },
    } as Partial<AppStoreState>);

    await store.getState().updateTemperatureUnit('imperial');

    expect(store.getState().snapshots[snapshot.key].unitSystem).toBe('imperial');
    expect(store.getState().preferences.temperatureUnit).toBe('imperial');
  });
});
