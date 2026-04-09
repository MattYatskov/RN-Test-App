import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { palette } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Variant = 'primary' | 'secondary' | 'danger';

type ActionButtonProps = {
  label: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
  variant?: Variant;
  delay?: number;
};

const variants: Record<Variant, { background: string; color: string }> = {
  primary: {
    background: palette.accent,
    color: palette.canvas,
  },
  secondary: {
    background: palette.overlay,
    color: palette.text,
  },
  danger: {
    background: palette.danger,
    color: palette.canvas,
  },
};

export const ActionButton = ({
  label,
  icon,
  onPress,
  disabled = false,
  variant = 'primary',
  delay = 0,
}: ActionButtonProps) => {
  const selectedVariant = variants[variant];

  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(350)}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: selectedVariant.background,
            opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
          },
        ]}>
        <View style={styles.content}>
          <Ionicons color={selectedVariant.color} name={icon} size={18} />
          <Text style={[styles.label, { color: selectedVariant.color }]}>
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
