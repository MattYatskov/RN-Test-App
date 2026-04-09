import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/theme';

type ContentSectionProps = {
  title: string;
  children: ReactNode;
};

export const ContentSection = ({ title, children }: ContentSectionProps) => (
  <View style={styles.section}>
    <Text style={styles.title}>{title}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: {
    gap: 14,
  },
  title: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 18,
  },
});
