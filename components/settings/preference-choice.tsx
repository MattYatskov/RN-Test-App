import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/theme';

export type PreferenceOption<T extends string> = {
  label: string;
  value: T;
};

type PreferenceChoiceProps<T extends string> = {
  label: string;
  options: PreferenceOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
};

export const PreferenceChoice = <T extends string>({
  label,
  options,
  selected,
  onSelect,
}: PreferenceChoiceProps<T>) => (
  <View style={styles.card}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.row}>
      {options.map((option) => {
        const active = option.value === selected;

        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.pill,
              active && styles.pillActive,
              {
                opacity: pressed ? 0.82 : 1,
              },
            ]}>
            <Text style={[styles.pillText, active && styles.pillTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 18,
  },
  label: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  pill: {
    backgroundColor: palette.panelMuted,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pillActive: {
    backgroundColor: palette.accent,
  },
  pillText: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '600',
  },
  pillTextActive: {
    color: palette.canvas,
  },
});
