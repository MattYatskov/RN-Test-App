import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/common/action-button';
import { ScreenShell } from '@/components/layout/screen-shell';
import { palette } from '@/constants/theme';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <ScreenShell
      subtitle="The route you opened is not part of the weather flow."
      title="Not found">
      <View style={styles.card}>
        <Text style={styles.title}>This screen does not exist.</Text>
        <Text style={styles.body}>
          Jump back to the weather dashboard and continue with location or city
          search.
        </Text>
        <ActionButton
          icon="home-outline"
          label="Back to dashboard"
          onPress={() => router.replace('/')}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 20,
  },
  title: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 20,
  },
  body: {
    color: palette.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
});
