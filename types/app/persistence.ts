import type { SearchHistoryEntry } from './location';
import type { UserPreferences } from './preferences';
import type { WeatherSnapshot } from './weather';

export interface PersistedState {
  snapshots: Record<string, WeatherSnapshot>;
  recentSearches: SearchHistoryEntry[];
  preferences: UserPreferences;
  currentLocationKey: string | null;
}
