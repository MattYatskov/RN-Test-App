import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { palette } from '@/constants/theme';

type MetricCardProps = {
  label: string;
  value: string;
  index?: number;
};

export const MetricCard = ({ label, value, index = 0 }: MetricCardProps) => (
  <Animated.View entering={FadeInUp.delay(index * 60).duration(350)} style={styles.card}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.panelMuted,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    flex: 1,
    minWidth: '47%',
    padding: 16,
  },
  label: {
    color: palette.textMuted,
    fontSize: 13,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  value: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 18,
  },
});
