import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '@/components/common/action-button';
import { IconCircleButton } from '@/components/common/icon-circle-button';
import { StatusBanner } from '@/components/common/status-banner';
import { ContentSection } from '@/components/layout/content-section';
import { ScreenShell } from '@/components/layout/screen-shell';
import { SearchCard } from '@/components/search/search-card';
import { ForecastStrip } from '@/components/weather/forecast-strip';
import { MetricCard } from '@/components/weather/metric-card';
import { WeatherHero } from '@/components/weather/weather-hero';
import { palette } from '@/constants/theme';
import {
  formatPercentage,
  formatPressure,
  formatVisibility,
  formatWindSpeed,
} from '@/lib/format';
import { useAppStore } from '@/stores/use-app-store';
import type { SearchHistoryEntry, WeatherSnapshot } from '@/types/app';

export default function HomeScreen() {
  const router = useRouter();
  const authInitialized = useAppStore((state) => state.authInitialized);
  const bootstrapError = useAppStore((state) => state.bootstrapError);
  const busyKey = useAppStore((state) => state.busyKey);
  const currentLocationKey = useAppStore((state) => state.currentLocationKey);
  const ensureSnapshot = useAppStore((state) => state.ensureSnapshot);
  const errorMessage = useAppStore((state) => state.errorMessage);
  const isHydrated = useAppStore((state) => state.isHydrated);
  const isOnline = useAppStore((state) => state.isOnline);
  const loadLocationWeather = useAppStore((state) => state.loadLocationWeather);
  const permissionState = useAppStore((state) => state.permissionState);
  const preferences = useAppStore((state) => state.preferences);
  const recentSearches = useAppStore((state) => state.recentSearches);
  const snapshots = useAppStore((state) => state.snapshots);
  const weatherStatus = useAppStore((state) => state.weatherStatus);
  const currentSnapshot = currentLocationKey ? snapshots[currentLocationKey] : null;
  const recentEntries = recentSearches.filter(
    (entry) => entry.key !== currentSnapshot?.key,
  );
  const metrics = currentSnapshot
    ? [
        {
          label: 'Humidity',
          value: formatPercentage(currentSnapshot.current.humidity),
        },
        {
          label: 'Wind',
          value: formatWindSpeed(
            currentSnapshot.current.windSpeed,
            preferences.windUnit,
            currentSnapshot.unitSystem,
          ),
        },
        {
          label: 'Visibility',
          value: formatVisibility(currentSnapshot.current.visibility),
        },
        {
          label: 'Pressure',
          value: formatPressure(currentSnapshot.current.pressure),
        },
      ]
    : [];

  useEffect(() => {
    if (
      !isHydrated ||
      !authInitialized ||
      preferences.defaultLanding !== 'location' ||
      currentSnapshot ||
      weatherStatus !== 'idle'
    ) {
      return;
    }

    void loadLocationWeather();
  }, [
    authInitialized,
    currentSnapshot,
    isHydrated,
    loadLocationWeather,
    preferences.defaultLanding,
    weatherStatus,
  ]);

  const openSnapshot = async (entry: SearchHistoryEntry | WeatherSnapshot) => {
    const resolvedSnapshot =
      'coordinates' in entry
        ? entry
        : await ensureSnapshot({
            key: entry.key,
            label: entry.label,
            country: entry.country,
            lat: entry.lat,
            lon: entry.lon,
            source: 'search',
          });

    router.push({
      pathname: '/city/[query]',
      params: {
        query: resolvedSnapshot.key,
        label: resolvedSnapshot.label,
        lat: `${resolvedSnapshot.coordinates.lat}`,
        lon: `${resolvedSnapshot.coordinates.lon}`,
        source: resolvedSnapshot.source,
      },
    });
  };

  return (
    <ScreenShell
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            void loadLocationWeather({ refresh: true });
          }}
          refreshing={
            weatherStatus === 'refreshing' ||
            (weatherStatus === 'loading' && busyKey === currentSnapshot?.key)
          }
          tintColor={palette.accent}
        />
      }
      rightSlot={
        <IconCircleButton
          icon="settings-outline"
          onPress={() => router.push('/settings')}
        />
      }
      subtitle="Live weather, offline backup, and a search deck built around your next destination."
      title="Weather deck">
      {!isOnline ? (
        <StatusBanner
          body="The app is offline right now, so cached weather stays visible until the connection comes back."
          title="Offline mode"
          tone="warning"
        />
      ) : null}
      {bootstrapError ? (
        <StatusBanner
          body={bootstrapError}
          title="Local restore issue"
          tone="danger"
        />
      ) : null}
      {currentSnapshot ? (
        <>
          <WeatherHero
            snapshot={currentSnapshot}
            unit={currentSnapshot.unitSystem}
          />
          {currentSnapshot.isStale ? (
            <StatusBanner
              body="This snapshot comes from cache and will refresh on the next successful request."
              title="Cached weather in view"
              tone="warning"
            />
          ) : null}
          {errorMessage ? (
            <StatusBanner
              body={errorMessage}
              title="Heads up"
              tone="neutral"
            />
          ) : null}
          <View style={styles.actionGrid}>
            <View style={styles.actionSlot}>
              <ActionButton
                icon="refresh-outline"
                label="Refresh local"
                onPress={() => {
                  void loadLocationWeather({ refresh: true });
                }}
              />
            </View>
            <View style={styles.actionSlot}>
              <ActionButton
                icon="compass-outline"
                label="View details"
                onPress={() => {
                  void openSnapshot(currentSnapshot);
                }}
                variant="secondary"
              />
            </View>
            <View style={styles.actionSlot}>
              <ActionButton
                icon="search-outline"
                label="City search"
                onPress={() => router.push('/search')}
                variant="secondary"
              />
            </View>
          </View>
          <ContentSection title="Now">
            <View style={styles.metricsGrid}>
              {metrics.map((metric, index) => (
                <MetricCard
                  index={index}
                  key={metric.label}
                  label={metric.label}
                  value={metric.value}
                />
              ))}
            </View>
          </ContentSection>
          <ContentSection title="Five-day outlook">
            <ForecastStrip
              forecast={currentSnapshot.forecast}
              timezoneOffset={currentSnapshot.timezoneOffset}
              unit={currentSnapshot.unitSystem}
            />
          </ContentSection>
          {recentEntries.length ? (
            <ContentSection title="Recent city visits">
              <View style={styles.stack}>
                {recentEntries.slice(0, 4).map((entry, index) => (
                  <SearchCard
                    badge="Recent"
                    delay={index * 40}
                    key={entry.key}
                    label={entry.label}
                    onPress={() => {
                      void openSnapshot(entry);
                    }}
                    subtitle="Open the saved city snapshot or refresh live weather."
                  />
                ))}
              </View>
            </ContentSection>
          ) : null}
        </>
      ) : (
        <View style={styles.emptyCard}>
          {weatherStatus === 'loading' ? (
            <ActivityIndicator color={palette.accent} size="large" />
          ) : null}
          <Text style={styles.emptyTitle}>Set the first forecast in motion</Text>
          <Text style={styles.emptyBody}>
            Start with your current location for automatic local weather, or go
            straight to city search if you prefer a manual flow.
          </Text>
          {errorMessage ? (
            <StatusBanner
              body={errorMessage}
              title="Location flow"
              tone="danger"
            />
          ) : null}
          <View style={styles.stack}>
            <ActionButton
              icon="location-outline"
              label="Use my location"
              onPress={() => {
                void loadLocationWeather({ refresh: true });
              }}
            />
            <ActionButton
              icon="search-outline"
              label="Search cities"
              onPress={() => router.push('/search')}
              variant="secondary"
            />
            {permissionState === 'denied' ? (
              <ActionButton
                icon="settings-outline"
                label="Open device settings"
                onPress={() => {
                  void Linking.openSettings();
                }}
                variant="secondary"
              />
            ) : null}
          </View>
        </View>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionSlot: {
    flex: 1,
    minWidth: 150,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  stack: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 16,
    padding: 22,
  },
  emptyTitle: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 22,
    lineHeight: 28,
  },
  emptyBody: {
    color: palette.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
});
