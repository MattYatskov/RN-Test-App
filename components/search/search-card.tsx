import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { palette } from '@/constants/theme';

type SearchCardProps = {
  label: string;
  subtitle: string;
  badge: string;
  busy?: boolean;
  delay?: number;
  onPress: () => void;
};

export const SearchCard = ({
  label,
  subtitle,
  badge,
  busy = false,
  delay = 0,
  onPress,
}: SearchCardProps) => (
  <Animated.View entering={FadeInUp.delay(delay).duration(300)}>
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          opacity: busy ? 0.65 : pressed ? 0.88 : 1,
        },
      ]}>
      <View style={styles.copy}>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>{badge}</Text>
        </View>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Ionicons color={palette.text} name="chevron-forward" size={18} />
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: palette.panel,
    borderRadius: 22,
    borderColor: palette.border,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 18,
  },
  copy: {
    flex: 1,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: palette.overlay,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeLabel: {
    color: palette.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  label: {
    color: palette.text,
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
