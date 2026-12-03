import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ribbons } from './Ribbons';
import { PressableScale, Rise, Text } from './ui';
import { useStore } from '@/lib/store';
import { colors, fonts, space } from '@/theme/tokens';

/**
 * Calm white page used by every in-app screen: a faint ribbon at the very top,
 * a large serif title, and one centred column with plenty of air.
 */
export function AppScreen({
  kicker,
  title,
  italic,
  right,
  children,
  back = false,
  tabs = true,
}: {
  kicker?: string;
  title: string;
  italic?: string;
  right?: ReactNode;
  children: ReactNode;
  back?: boolean;
  tabs?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const parentName = useStore((s) => s.parentName);
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Ribbons compact opacity={0.32} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingBottom: tabs ? 140 : insets.bottom + space.xxl }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <View style={styles.top}>
            {back ? (
              <PressableScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={styles.round} accessibilityLabel="Back">
                <Text variant="title" style={{ marginTop: -3 }}>
                  ‹
                </Text>
              </PressableScale>
            ) : (
              <View />
            )}
            {right ?? (
              <PressableScale onPress={() => router.push('/settings')} style={styles.round} accessibilityLabel="Settings and privacy">
                <Text variant="bodyBold">{(parentName || 'A').slice(0, 1).toUpperCase()}</Text>
              </PressableScale>
            )}
          </View>
          <Rise index={0} style={{ gap: 6 }}>
            {kicker ? (
              <Text variant="caption" color={colors.accent}>
                {kicker}
              </Text>
            ) : null}
            <Text style={styles.title}>
              {title}
              {italic ? <Text style={[styles.title, { fontFamily: fonts.displayItalic }]}>{` ${italic}`}</Text> : null}
            </Text>
          </Rise>
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { paddingHorizontal: space.gutter, gap: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 40 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 39, letterSpacing: -0.8, color: colors.ink },
});
