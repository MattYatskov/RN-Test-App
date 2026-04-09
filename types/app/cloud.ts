import type { SearchHistoryEntry } from './location';
import type { UserPreferences } from './preferences';

export interface CloudState {
  preferences: UserPreferences;
  recentSearches: SearchHistoryEntry[];
  updatedAt: number;
}
