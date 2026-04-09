import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { palette } from '@/constants/theme';

type IconCircleButtonProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  disabled?: boolean;
};

export const IconCircleButton = ({
  icon,
  onPress,
  disabled = false,
}: IconCircleButtonProps) => (
  <Pressable
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      {
        opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
      },
    ]}>
    <Ionicons color={palette.text} name={icon} size={20} />
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: palette.overlay,
    borderColor: palette.border,
    borderRadius: 16,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
});
