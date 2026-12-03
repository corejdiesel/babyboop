import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IssueMockup } from '@/components/IssueMockup';
import { Orbs } from '@/components/Orbs';
import { Ribbons } from '@/components/Ribbons';
import { SiteFrame, useWide } from '@/components/SiteFrame';
import { Button, Logo, Text } from '@/components/ui';
import { colors, fonts, space } from '@/theme/tokens';

/** Copy appears after the ribbons have mostly drawn, so the page settles in two calm beats. */
const after = (i: number) => FadeInDown.delay(1500 + i * 140).duration(700);

export default function Welcome() {
  const wide = useWide();
  return wide ? <WelcomeWide /> : <WelcomeMobile />;
}

function WelcomeWide() {
  return (
    <SiteFrame ribbons={1}>
      <View style={styles.wideRow}>
        <View style={{ flex: 1, gap: space.xl, maxWidth: 560 }}>
          <Animated.View entering={after(0)}>
            <Text variant="caption" color={colors.inkMuted}>
              A private monthly newsletter for your family
            </Text>
          </Animated.View>
          <Animated.View entering={after(1)}>
            <Text style={styles.wideHeadline}>
              Their little life,{'\n'}
              <Text style={[styles.wideHeadline, { fontFamily: fonts.displayItalic }]}>beautifully told.</Text>
            </Text>
          </Animated.View>
          <Animated.View entering={after(2)}>
            <Text variant="lead" color={colors.inkMuted} style={{ fontSize: 19, lineHeight: 29, maxWidth: 460 }}>
              Save photos and little notes as the month goes by. On the 1st, Baby Boop gathers them into one
              beautiful update for the people who love them most.
            </Text>
          </Animated.View>
          <Animated.View entering={after(3)} style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
            <Button label="Start your newsletter" onPress={() => router.push('/onboarding/child')} style={{ paddingHorizontal: 34 }} />
            <Button label="See an example" kind="ghost" onPress={() => router.push('/demo')} />
          </Animated.View>
        </View>
        <Animated.View entering={FadeIn.delay(1200).duration(900)} style={{ flex: 1, alignItems: 'center' }}>
          <IssueMockup scale={1.05} />
        </Animated.View>
      </View>
    </SiteFrame>
  );
}

function WelcomeMobile() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Orbs variant="hero" opacity={0.5} />
      <Ribbons />
      <View style={{ paddingTop: insets.top + space.xl, alignItems: 'center' }}>
        <Animated.View entering={FadeIn.delay(1300).duration(700)}>
          <Logo size={30} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }} />
      <View style={[styles.mobileBottom, { paddingBottom: insets.bottom + space.xl }]}>
        <Animated.View entering={after(0)}>
          <Text style={styles.mobileHeadline}>
            Their little life,{'\n'}
            <Text style={[styles.mobileHeadline, { fontFamily: fonts.displayItalic }]}>beautifully told.</Text>
          </Text>
        </Animated.View>
        <Animated.View entering={after(1)}>
          <Text variant="lead" color={colors.inkMuted}>
            One private update a month for the people who love them most. No group chats, no pressure.
          </Text>
        </Animated.View>
        <Animated.View entering={after(2)} style={{ gap: space.sm, marginTop: space.md }}>
          <Button label="Start your newsletter" onPress={() => router.push('/onboarding/child')} />
          <Button label="See an example" kind="ghost" onPress={() => router.push('/demo')} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wideRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
    paddingHorizontal: 64,
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
  },
  wideHeadline: { fontFamily: fonts.display, fontSize: 72, lineHeight: 76, letterSpacing: -2, color: colors.ink },
  mobileBottom: { paddingHorizontal: 28, gap: space.md, width: '100%', maxWidth: 520, alignSelf: 'center' },
  mobileHeadline: { fontFamily: fonts.display, fontSize: 42, lineHeight: 46, letterSpacing: -1.2, color: colors.ink },
});
