import { applyFreshnessToSnapshot, mergeRecentSearches } from '@/lib/storage';
import type { SearchHistoryEntry, WeatherSnapshot } from '@/types/app';

describe('storage helpers', () => {
  it('keeps the most recent unique city entries', () => {
    const local: SearchHistoryEntry[] = [
      {
        key: 'coords:41.72,44.79',
        label: 'Tbilisi, GE',
        country: 'GE',
        lat: 41.72,
        lon: 44.79,
        source: 'search',
        lastViewedAt: 20,
      },
      {
        key: 'coords:52.52,13.40',
        label: 'Berlin, DE',
        country: 'DE',
        lat: 52.52,
        lon: 13.4,
        source: 'search',
        lastViewedAt: 10,
      },
    ];
    const remote: SearchHistoryEntry[] = [
      {
        key: 'coords:41.72,44.79',
        label: 'Tbilisi, GE',
        country: 'GE',
        lat: 41.72,
        lon: 44.79,
        source: 'search',
        lastViewedAt: 25,
      },
      {
        key: 'coords:35.68,139.69',
        label: 'Tokyo, JP',
        country: 'JP',
        lat: 35.68,
        lon: 139.69,
        source: 'search',
        lastViewedAt: 22,
      },
    ];

    const merged = mergeRecentSearches(local, remote, 3);

    expect(merged.map((entry) => entry.key)).toEqual([
      'coords:41.72,44.79',
      'coords:35.68,139.69',
      'coords:52.52,13.40',
    ]);
  });

  it('marks snapshots stale when they are older than the cache ttl', () => {
    const snapshot: WeatherSnapshot = {
      key: 'coords:52.52,13.40',
      label: 'Berlin, DE',
      country: 'DE',
      coordinates: { lat: 52.52, lon: 13.4 },
      current: {
        timestamp: 1700000000,
        temperature: 14,
        feelsLike: 13,
        humidity: 66,
        windSpeed: 3,
        pressure: 1011,
        visibility: 8000,
        cloudCover: 40,
        sunrise: 1700001000,
        sunset: 1700039000,
        condition: 'Clouds',
        conditionDescription: 'Broken Clouds',
        iconCode: '04d',
      },
      forecast: [],
      fetchedAt: 0,
      isStale: false,
      source: 'search',
      timezoneOffset: 0,
      unitSystem: 'metric',
    };

    expect(applyFreshnessToSnapshot(snapshot, 2_000_000).isStale).toBe(true);
  });
});
