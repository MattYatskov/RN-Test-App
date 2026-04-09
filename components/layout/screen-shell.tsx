import type { ReactElement, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type RefreshControl,
  type ScrollViewProps,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette } from '@/constants/theme';

type ScreenShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  refreshControl?: ReactElement<React.ComponentProps<typeof RefreshControl>>;
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
};

export const ScreenShell = ({
  title,
  subtitle,
  children,
  leftSlot,
  rightSlot,
  refreshControl,
  keyboardShouldPersistTaps = 'never',
}: ScreenShellProps) => (
  <SafeAreaView edges={['top']} style={styles.safeArea}>
    <View style={styles.background}>
      <View style={styles.orbOne} />
      <View style={styles.orbTwo} />
    </View>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(320)} style={styles.header}>
          {leftSlot ? <View style={styles.leftSlot}>{leftSlot}</View> : null}
          <View style={styles.headerCopy}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
        </Animated.View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: palette.canvas,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  orbOne: {
    backgroundColor: 'rgba(136, 224, 203, 0.12)',
    borderRadius: 240,
    height: 240,
    position: 'absolute',
    right: -70,
    top: -40,
    width: 240,
  },
  orbTwo: {
    backgroundColor: 'rgba(244, 181, 122, 0.08)',
    borderRadius: 220,
    height: 220,
    left: -80,
    position: 'absolute',
    top: 220,
    width: 220,
  },
  content: {
    gap: 22,
    paddingBottom: 36,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  leftSlot: {
    marginRight: 12,
    paddingTop: 4,
  },
  headerCopy: {
    flex: 1,
    gap: 8,
  },
  title: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 300,
  },
  rightSlot: {
    marginLeft: 12,
    paddingTop: 4,
  },
});
