import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { startTransition, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { StatusBanner } from '@/components/common/status-banner';
import { ContentSection } from '@/components/layout/content-section';
import { ScreenShell } from '@/components/layout/screen-shell';
import { BackIconButton } from '@/components/navigation/back-icon-button';
import { HomeIconButton } from '@/components/navigation/home-icon-button';
import { SearchCard } from '@/components/search/search-card';
import { palette } from '@/constants/theme';
import { useAppStore } from '@/stores/use-app-store';
import type { SearchHistoryEntry, SearchSuggestion } from '@/types/app';

export default function SearchScreen() {
  const router = useRouter();
  const busyKey = useAppStore((state) => state.busyKey);
  const clearSearchResults = useAppStore((state) => state.clearSearchResults);
  const ensureSnapshot = useAppStore((state) => state.ensureSnapshot);
  const isOnline = useAppStore((state) => state.isOnline);
  const recentSearches = useAppStore((state) => state.recentSearches);
  const searchCities = useAppStore((state) => state.searchCities);
  const searchError = useAppStore((state) => state.searchError);
  const searchResults = useAppStore((state) => state.searchResults);
  const searchStatus = useAppStore((state) => state.searchStatus);
  const [query, setQuery] = useState('');

  const openTarget = async (target: SearchSuggestion | SearchHistoryEntry) => {
    const snapshot = await ensureSnapshot({
      key: target.key,
      label: target.label,
      country: target.country,
      lat: target.lat,
      lon: target.lon,
      source: 'search',
    });

    startTransition(() => {
      router.push({
        pathname: '/city/[query]',
        params: {
          query: snapshot.key,
          label: snapshot.label,
          lat: `${snapshot.coordinates.lat}`,
          lon: `${snapshot.coordinates.lon}`,
          source: 'search',
        },
      });
    });
  };

  return (
    <ScreenShell
      leftSlot={<BackIconButton />}
      keyboardShouldPersistTaps="handled"
      rightSlot={<HomeIconButton />}
      subtitle="Search any city worldwide, then dive into the saved or live weather snapshot."
      title="City search">
      {!isOnline ? (
        <StatusBanner
          body="Fresh search needs a connection, but recent cities below stay available from cache."
          title="Offline search"
          tone="warning"
        />
      ) : null}
      <View style={styles.searchPanel}>
        <Text style={styles.inputLabel}>Search query</Text>
        <View style={styles.inputRow}>
          <TextInput
            autoCapitalize="words"
            autoCorrect={false}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              void searchCities(query);
            }}
            placeholder="Berlin, Tbilisi, Cape Town..."
            placeholderTextColor={palette.textMuted}
            returnKeyType="search"
            style={styles.input}
            value={query}
          />
          <Pressable
            disabled={searchStatus === 'loading'}
            onPress={() => {
              void searchCities(query);
            }}
            style={({ pressed }) => [
              styles.searchButton,
              {
                opacity: searchStatus === 'loading' ? 0.65 : pressed ? 0.82 : 1,
              },
            ]}>
            {searchStatus === 'loading' ? (
              <ActivityIndicator color={palette.canvas} />
            ) : (
              <Ionicons color={palette.canvas} name="search-outline" size={20} />
            )}
          </Pressable>
        </View>
        {searchResults.length ? (
          <Pressable
            onPress={clearSearchResults}
            style={({ pressed }) => [
              styles.clearLink,
              {
                opacity: pressed ? 0.75 : 1,
              },
            ]}>
            <Text style={styles.clearText}>Clear current results</Text>
          </Pressable>
        ) : null}
      </View>
      {searchError ? (
        <StatusBanner
          body={searchError}
          title="Search status"
          tone="danger"
        />
      ) : null}
      {searchResults.length ? (
        <ContentSection title="Search results">
          <View style={styles.stack}>
            {searchResults.map((result, index) => (
              <SearchCard
                badge="Live"
                busy={busyKey === result.key}
                delay={index * 40}
                key={result.key}
                label={result.label}
                onPress={() => {
                  void openTarget(result);
                }}
                subtitle="Load the current weather and forecast for this city."
              />
            ))}
          </View>
        </ContentSection>
      ) : null}
      {recentSearches.length ? (
        <ContentSection title="Recent cities">
          <View style={styles.stack}>
            {recentSearches.map((entry, index) => (
              <SearchCard
                badge="Saved"
                busy={busyKey === entry.key}
                delay={index * 40}
                key={entry.key}
                label={entry.label}
                onPress={() => {
                  void openTarget(entry);
                }}
                subtitle="Open the saved snapshot instantly, then refresh if you are online."
              />
            ))}
          </View>
        </ContentSection>
      ) : null}
      {!searchResults.length && !recentSearches.length ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Nothing queued yet</Text>
          <Text style={styles.emptyBody}>
            Run a search above to create the first saved city card.
          </Text>
        </View>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  searchPanel: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  inputLabel: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 15,
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    backgroundColor: palette.panelMuted,
    borderRadius: 18,
    color: palette.text,
    flex: 1,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchButton: {
    alignItems: 'center',
    backgroundColor: palette.accent,
    borderRadius: 18,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  clearLink: {
    alignSelf: 'flex-start',
  },
  clearText: {
    color: palette.accentStrong,
    fontSize: 13,
    fontWeight: '600',
  },
  stack: {
    gap: 12,
  },
  emptyState: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 10,
    padding: 18,
  },
  emptyTitle: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 18,
  },
  emptyBody: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
});
