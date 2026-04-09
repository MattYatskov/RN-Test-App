import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/theme';

type BannerTone = 'neutral' | 'warning' | 'danger' | 'success';

type StatusBannerProps = {
  title: string;
  body: string;
  tone?: BannerTone;
};

const toneStyles: Record<BannerTone, { background: string; border: string }> = {
  neutral: {
    background: 'rgba(125, 216, 241, 0.14)',
    border: 'rgba(125, 216, 241, 0.24)',
  },
  warning: {
    background: 'rgba(246, 209, 132, 0.16)',
    border: 'rgba(246, 209, 132, 0.28)',
  },
  danger: {
    background: 'rgba(255, 140, 122, 0.16)',
    border: 'rgba(255, 140, 122, 0.28)',
  },
  success: {
    background: 'rgba(102, 211, 166, 0.16)',
    border: 'rgba(102, 211, 166, 0.28)',
  },
};

export const StatusBanner = ({
  title,
  body,
  tone = 'neutral',
}: StatusBannerProps) => (
  <View
    style={[
      styles.container,
      {
        backgroundColor: toneStyles[tone].background,
        borderColor: toneStyles[tone].border,
      },
    ]}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.body}>{body}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
  title: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
