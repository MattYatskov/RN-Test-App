import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/common/action-button';
import { StatusBanner } from '@/components/common/status-banner';
import { ScreenShell } from '@/components/layout/screen-shell';
import { BackIconButton } from '@/components/navigation/back-icon-button';
import { HomeIconButton } from '@/components/navigation/home-icon-button';
import { PreferenceChoice } from '@/components/settings/preference-choice';
import { palette } from '@/constants/theme';
import { formatSyncMoment, formatShortUid } from '@/lib/format';
import { useAppStore } from '@/stores/use-app-store';
import type { LandingMode, TemperatureUnit, WindUnit } from '@/types/app';

const resolveAuthIssueCopy = (message: string) => {
  if (message.includes('auth/configuration-not-found')) {
    return 'Firebase Authentication is not configured for anonymous sign-in yet. Open Firebase Console, go to Authentication, finish setup, and enable Anonymous sign-in for this project.';
  }

  return message;
};

const temperatureOptions: { label: string; value: TemperatureUnit }[] = [
  { label: 'Celsius', value: 'metric' },
  { label: 'Fahrenheit', value: 'imperial' },
];

const windOptions: { label: string; value: WindUnit }[] = [
  { label: 'km/h', value: 'kph' },
  { label: 'm/s', value: 'mps' },
  { label: 'mph', value: 'mph' },
];

const landingOptions: { label: string; value: LandingMode }[] = [
  { label: 'Location first', value: 'location' },
  { label: 'Search first', value: 'search' },
];

export default function SettingsScreen() {
  const authError = useAppStore((state) => state.authError);
  const authUser = useAppStore((state) => state.authUser);
  const clearLocalCache = useAppStore((state) => state.clearLocalCache);
  const isOnline = useAppStore((state) => state.isOnline);
  const preferences = useAppStore((state) => state.preferences);
  const renewSession = useAppStore((state) => state.renewSession);
  const secureSession = useAppStore((state) => state.secureSession);
  const syncCloudState = useAppStore((state) => state.syncCloudState);
  const syncStatus = useAppStore((state) => state.syncStatus);
  const updateLandingMode = useAppStore((state) => state.updateLandingMode);
  const updateTemperatureUnit = useAppStore(
    (state) => state.updateTemperatureUnit,
  );
  const updateWindUnit = useAppStore((state) => state.updateWindUnit);

  return (
    <ScreenShell
      leftSlot={<BackIconButton />}
      rightSlot={<HomeIconButton />}
      subtitle="Tune units, cloud sync, and the anonymous Firebase session that backs the app."
      title="Settings">
      {!isOnline ? (
        <StatusBanner
          body="Cloud sync pauses while you are offline, but local preferences and cached weather still stay available."
          title="Offline status"
          tone="warning"
        />
      ) : null}
      <PreferenceChoice<TemperatureUnit>
        label="Temperature unit"
        onSelect={(value) => {
          void updateTemperatureUnit(value);
        }}
        options={temperatureOptions}
        selected={preferences.temperatureUnit}
      />
      <PreferenceChoice<WindUnit>
        label="Wind unit"
        onSelect={(value) => {
          void updateWindUnit(value);
        }}
        options={windOptions}
        selected={preferences.windUnit}
      />
      <PreferenceChoice<LandingMode>
        label="Default landing mode"
        onSelect={(value) => {
          void updateLandingMode(value);
        }}
        options={landingOptions}
        selected={preferences.defaultLanding}
      />
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Cloud sync</Text>
        {authError ? (
          <StatusBanner
            body={resolveAuthIssueCopy(authError)}
            title="Firebase auth unavailable"
            tone="danger"
          />
        ) : null}
        <Text style={styles.panelBody}>
          Status: {authError ? 'Unavailable' : syncStatus === 'ready' ? 'Ready' : syncStatus}
        </Text>
        <Text style={styles.panelBody}>
          Last sync: {formatSyncMoment(preferences.lastSyncAt)}
        </Text>
        <View style={styles.stack}>
          <ActionButton
            disabled={!isOnline || !authUser || Boolean(authError) || syncStatus === 'syncing'}
            icon="cloud-upload-outline"
            label={syncStatus === 'syncing' ? 'Syncing…' : 'Sync now'}
            onPress={() => {
              void syncCloudState();
            }}
          />
        </View>
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Anonymous session</Text>
        <Text style={styles.panelBody}>
          Firebase UID: {authUser ? formatShortUid(authUser.uid) : authError ? 'Unavailable' : 'Connecting…'}
        </Text>
        <Text style={styles.panelBody}>
          Secure session: {secureSession ? formatSyncMoment(secureSession.storedAt) : 'Not stored yet'}
        </Text>
        <View style={styles.stack}>
          <ActionButton
            disabled={!isOnline || Boolean(authError)}
            icon="refresh-circle-outline"
            label="Renew session"
            onPress={() => {
              void renewSession();
            }}
            variant="secondary"
          />
        </View>
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Local cache</Text>
        <Text style={styles.panelBody}>
          Clear cached weather snapshots without removing your synced preferences
          or city history.
        </Text>
        <View style={styles.stack}>
          <ActionButton
            icon="trash-outline"
            label="Clear cached weather"
            onPress={() => {
              void clearLocalCache();
            }}
            variant="danger"
          />
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  panelTitle: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 16,
  },
  panelBody: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  stack: {
    gap: 12,
    marginTop: 8,
  },
});
