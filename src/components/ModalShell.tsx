import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale, Text } from './ui';
import { colors, space } from '@/theme/tokens';

/** Sheet-style screen used for compose, add-reader and preview. */
export function ModalShell({
  title,
  children,
  action,
  footer,
  background = colors.surface,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  background?: string;
}) {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'ios' ? space.lg : insets.top + space.md;
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <PressableScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} accessibilityRole="button">
          <Text variant="bodyBold" color={colors.inkMuted}>
            Close
          </Text>
        </PressableScale>
        <Text variant="bodyBold">{title}</Text>
        <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{action}</View>
      </View>
      <View style={styles.grabber} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: space.xl }]}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.gutter,
    paddingBottom: space.md,
  },
  grabber: { height: 1, backgroundColor: colors.hairline },
  content: { padding: space.gutter, gap: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  footer: {
    paddingHorizontal: space.gutter,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
});
