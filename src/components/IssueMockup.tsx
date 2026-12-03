import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import { Sticker } from './Stickers';
import { Logo, Text } from './ui';
import { colors, palette, radii, shadow, space } from '@/theme/tokens';

/**
 * A pretend issue floating in the hero, so a first-time visitor instantly sees
 * what Grandma receives: a tiny pastel magazine with locked photo tiles and
 * reactions. Purely decorative.
 */
export function IssueMockup({ scale = 1 }: { scale?: number }) {
  const w = 340 * scale;
  return (
    <View style={{ width: w + 60, height: 470 * scale, alignItems: 'center', justifyContent: 'center' }}>
      {/* back card */}
      <Animated.View
        entering={FadeInUp.delay(350).duration(600)}
        style={[styles.card, shadow, { width: w * 0.86, height: 380 * scale, transform: [{ rotate: '-7deg' }, { translateX: -36 * scale }], opacity: 0.9 }]}>
        <LinearGradient colors={[palette.blue, palette.yellow]} style={{ flex: 1, borderRadius: radii.lg }} />
      </Animated.View>

      {/* front card */}
      <Animated.View
        entering={FadeInUp.delay(200).duration(650)}
        style={[styles.card, shadow, { position: 'absolute', width: w, transform: [{ rotate: '3deg' }] }]}>
        <LinearGradient
          colors={[palette.pink, palette.blue, palette.yellow]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: space.lg * scale, gap: 2 }}>
          <Logo size={14 * scale} />
          <Text variant="caption" color={colors.inkMuted} style={{ marginTop: 10 * scale, fontSize: 9 * scale }}>
            The December issue
          </Text>
          <Text variant="title" style={{ fontSize: 22 * scale, lineHeight: 26 * scale }}>
            Ava’s December
          </Text>
        </LinearGradient>
        <View style={{ padding: space.lg * scale, gap: 10 * scale }}>
          <Text
            variant="body"
            style={{ fontFamily: 'Fraunces_400Regular_Italic', fontSize: 14 * scale, lineHeight: 20 * scale }}>
            Ava found her feet this month and will not stop grabbing them…
          </Text>
          <View style={{ flexDirection: 'row', gap: 6 * scale }}>
            {[
              [palette.pinkDeep, palette.peach],
              [palette.blueDeep, palette.lilac],
              [palette.yellowDeep, palette.pink],
            ].map((c, i) => (
              <LinearGradient key={i} colors={c as [string, string]} style={[styles.tile, { height: 78 * scale }]}>
                {i === 1 ? (
                  <View style={styles.lock}>
                    <Text variant="bodyBold" style={{ fontSize: 9 * scale }}>
                      🔒 Tap to view
                    </Text>
                  </View>
                ) : null}
              </LinearGradient>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 * scale }}>
            {['❤️', '🥹', '😍'].map((e) => (
              <View key={e} style={[styles.reaction, { width: 30 * scale, height: 30 * scale }]}>
                <Text style={{ fontSize: 14 * scale }}>{e}</Text>
              </View>
            ))}
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-end' }}>
              <Text variant="small" color={colors.inkMuted} style={{ fontSize: 11 * scale }}>
                Grandma + 6 read this
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* reaction bubble */}
      <Animated.View
        entering={ZoomIn.delay(900).springify().damping(9)}
        style={[styles.bubble, shadow, { right: 0, bottom: 40 * scale }]}>
        <Text variant="bodyBold" style={{ fontSize: 13 * scale }}>
          👵 “She’s got your nose!”
        </Text>
      </Animated.View>

      <Sticker shape="heart" color={colors.accent} size={54 * scale} style={{ top: 10 * scale, right: 14 * scale }} rotate={12} />
      <Sticker shape="star" color={palette.yellowDeep} size={46 * scale} style={{ bottom: 10 * scale, left: 6 * scale }} delay={600} rotate={-10} />
      <Sticker shape="sparkle" color={palette.blueDeep} size={34 * scale} style={{ top: 70 * scale, left: 0 }} delay={1200} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, overflow: 'hidden' },
  tile: { flex: 1, borderRadius: radii.sm, justifyContent: 'flex-end', padding: 4 },
  lock: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: radii.pill, paddingVertical: 3, alignItems: 'center' },
  reaction: { borderRadius: 99, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  bubble: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
