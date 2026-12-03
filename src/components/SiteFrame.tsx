import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Orbs } from './Orbs';
import { Ribbons } from './Ribbons';
import { Logo, PressableScale, Text } from './ui';
import { colors, radii, space } from '@/theme/tokens';

export const WIDE = 960;
export const useWide = () => useWindowDimensions().width >= WIDE;

/**
 * Desktop frame: white page, thread ribbons with a soft glow, plus a proper site header, so the web build
 * reads as a real consumer website rather than a stretched phone screen.
 * On phones it renders just the ribbons and lets the screen own the layout.
 */
export function SiteFrame({ children, ribbons = 1 }: { children: ReactNode; ribbons?: number }) {
  const wide = useWide();
  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: colors.canvas }}>
      {ribbons > 0 ? <Orbs variant="hero" opacity={0.5 * Math.min(1, ribbons)} /> : null}
      {ribbons > 0 ? <Ribbons opacity={ribbons} /> : null}
      {wide ? <TopNav /> : null}
      <View style={{ flex: 1 }}>{children}</View>
      {wide ? (
        <View style={styles.footer}>
          <Text variant="small" color={colors.inkMuted}>
            © {new Date().getFullYear()} Baby Boop · Made in the UK with love
          </Text>
          <Text variant="small" color={colors.inkMuted}>
            Privacy · Terms · Help
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function TopNav() {
  return (
    <View style={styles.nav}>
      <PressableScale onPress={() => router.replace('/')} accessibilityRole="link" scaleTo={0.98}>
        <Logo size={28} />
      </PressableScale>
      <View style={styles.links}>
        {['How it works', 'Privacy', 'For grandparents', 'Pricing'].map((l) => (
          <Text key={l} variant="bodyBold" color={colors.ink} style={{ opacity: 0.75 }}>
            {l}
          </Text>
        ))}
      </View>
      <PressableScale style={styles.signIn} accessibilityRole="button">
        <Text variant="bodyBold">Sign in</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    height: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 48,
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
  },
  links: { flexDirection: 'row', gap: space.xxl },
  signIn: {
    paddingHorizontal: 20,
    height: 42,
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 48,
    paddingVertical: space.lg,
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
  },
});
