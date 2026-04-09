import type { SnapshotSource } from './enums';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface SnapshotTarget {
  key: string;
  label: string;
  country?: string;
  lat: number;
  lon: number;
  source: SnapshotSource;
}

export type SearchSuggestion = SnapshotTarget;

export interface SearchHistoryEntry extends SnapshotTarget {
  lastViewedAt: number;
}
