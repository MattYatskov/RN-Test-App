import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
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
import { BackIconButton } from '@/components/navigation/back-icon-button';
import { ForecastDetailList } from '@/components/weather/forecast-detail-list';
import { MetricCard } from '@/components/weather/metric-card';
import { WeatherHero } from '@/components/weather/weather-hero';
import { palette } from '@/constants/theme';
import {
  formatClock,
  formatPercentage,
  formatPressure,
  formatVisibility,
  formatWindSpeed,
} from '@/lib/format';
import { useAppStore } from '@/stores/use-app-store';

export default function CityDetailsScreen() {
  const params = useLocalSearchParams<{
    query: string;
    label?: string;
    lat?: string;
    lon?: string;
    source?: string;
  }>();
  const router = useRouter();
  const busyKey = useAppStore((state) => state.busyKey);
  const currentLocationKey = useAppStore((state) => state.currentLocationKey);
  const ensureSnapshot = useAppStore((state) => state.ensureSnapshot);
  const errorMessage = useAppStore((state) => state.errorMessage);
  const isOnline = useAppStore((state) => state.isOnline);
  const loadCityWeather = useAppStore((state) => state.loadCityWeather);
  const loadLocationWeather = useAppStore((state) => state.loadLocationWeather);
  const preferences = useAppStore((state) => state.preferences);
  const snapshots = useAppStore((state) => state.snapshots);
  const weatherStatus = useAppStore((state) => state.weatherStatus);
  const routeSnapshot = params.query ? snapshots[params.query] : null;
  const activeSnapshot =
    routeSnapshot ??
    (params.source === 'location' && currentLocationKey
      ? snapshots[currentLocationKey]
      : null);

  useEffect(() => {
    if (activeSnapshot) {
      return;
    }

    if (params.source === 'location') {
      void loadLocationWeather();
      return;
    }

    if (!params.query || !params.lat || !params.lon) {
      return;
    }

    void ensureSnapshot({
      key: params.query,
      label: params.label ?? 'Selected city',
      lat: Number(params.lat),
      lon: Number(params.lon),
      source: 'search',
    });
  }, [
    activeSnapshot,
    ensureSnapshot,
    loadLocationWeather,
    params.label,
    params.lat,
    params.lon,
    params.query,
    params.source,
  ]);

  const handleRefresh = () => {
    if (params.source === 'location') {
      void loadLocationWeather({ refresh: true });
      return;
    }

    if (!activeSnapshot) {
      return;
    }

    void loadCityWeather(
      {
        key: activeSnapshot.key,
        label: activeSnapshot.label,
        country: activeSnapshot.country,
        lat: activeSnapshot.coordinates.lat,
        lon: activeSnapshot.coordinates.lon,
        source: 'search',
      },
      { refresh: true },
    );
  };

  const metrics = activeSnapshot
    ? [
        {
          label: 'Humidity',
          value: formatPercentage(activeSnapshot.current.humidity),
        },
        {
          label: 'Wind',
          value: formatWindSpeed(
            activeSnapshot.current.windSpeed,
            preferences.windUnit,
            activeSnapshot.unitSystem,
          ),
        },
        {
          label: 'Pressure',
          value: formatPressure(activeSnapshot.current.pressure),
        },
        {
          label: 'Visibility',
          value: formatVisibility(activeSnapshot.current.visibility),
        },
        {
          label: 'Sunrise',
          value: formatClock(
            activeSnapshot.current.sunrise,
            activeSnapshot.timezoneOffset,
          ),
        },
        {
          label: 'Sunset',
          value: formatClock(
            activeSnapshot.current.sunset,
            activeSnapshot.timezoneOffset,
          ),
        },
      ]
    : [];

  return (
    <ScreenShell
      leftSlot={<BackIconButton />}
      refreshControl={
        <RefreshControl
          onRefresh={handleRefresh}
          refreshing={
            weatherStatus === 'refreshing' ||
            (weatherStatus === 'loading' && busyKey === activeSnapshot?.key)
          }
          tintColor={palette.accent}
        />
      }
      rightSlot={
        <IconCircleButton
          icon="search-outline"
          onPress={() => router.push('/search')}
        />
      }
      subtitle="Detailed conditions, key metrics, and a compact forecast timeline."
      title={activeSnapshot?.label ?? params.label ?? 'City detail'}>
      {!isOnline ? (
        <StatusBanner
          body="This detail view can still render from the cache while the app is offline."
          title="Offline detail"
          tone="warning"
        />
      ) : null}
      {!activeSnapshot && weatherStatus === 'loading' ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={palette.accent} size="large" />
          <Text style={styles.loadingText}>Loading forecast detail…</Text>
        </View>
      ) : null}
      {!activeSnapshot && errorMessage ? (
        <StatusBanner
          body={errorMessage}
          title="Unable to open detail"
          tone="danger"
        />
      ) : null}
      {activeSnapshot ? (
        <>
          <WeatherHero
            snapshot={activeSnapshot}
            unit={activeSnapshot.unitSystem}
          />
          {activeSnapshot.isStale ? (
            <StatusBanner
              body="This detail card is using cached weather until a fresh response comes back."
              title="Cached detail"
              tone="warning"
            />
          ) : null}
          {errorMessage ? (
            <StatusBanner body={errorMessage} title="Update status" tone="neutral" />
          ) : null}
          <View style={styles.actionRow}>
            <View style={styles.actionSlot}>
              <ActionButton
                icon="refresh-outline"
                label="Refresh"
                onPress={handleRefresh}
              />
            </View>
            <View style={styles.actionSlot}>
              <ActionButton
                icon="search-outline"
                label="Search cities"
                onPress={() => router.push('/search')}
                variant="secondary"
              />
            </View>
          </View>
          <ContentSection title="Conditions">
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
          <ContentSection title="Forecast rhythm">
            <ForecastDetailList
              forecast={activeSnapshot.forecast}
              temperatureUnit={activeSnapshot.unitSystem}
              timezoneOffset={activeSnapshot.timezoneOffset}
              windUnit={preferences.windUnit}
            />
          </ContentSection>
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  loadingCard: {
    alignItems: 'center',
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 24,
  },
  loadingText: {
    color: palette.textMuted,
    fontSize: 15,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionSlot: {
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
