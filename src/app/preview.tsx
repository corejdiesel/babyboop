import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ModalShell } from '@/components/ModalShell';
import { Chip, Logo, Text } from '@/components/ui';
import { ageLabel, issueKey, monthName } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, palette, radii, space } from '@/theme/tokens';

/**
 * Preview of the monthly issue as a reader sees it. "In their inbox" shows the
 * email version, where photos are soft blurred tiles (the plan's D2
 * recommendation); "After they verify" shows the full issue in the web app.
 * Photos are end-to-end encrypted on the parent's phone (decided 3 Dec 2026),
 * so the server can't open them: the email only ever carries a tiny blurred
 * preview generated on the phone, and the real photo is decrypted on a
 * verified circle device after the tap.
 */
export default function Preview() {
  const { children, moments, parentName } = useStore();
  const [mode, setMode] = useState<'email' | 'verified'>('email');
  const now = new Date();
  const items = moments.filter((m) => m.issue === issueKey(now)).slice().reverse();
  const names = children.map((c) => c.name).join(' & ') || 'Your little one';
  const blurred = mode === 'email';

  return (
    <ModalShell title="Preview" background={colors.canvas}>
      <View style={{ flexDirection: 'row', gap: space.sm, justifyContent: 'center' }}>
        <Chip label="In their inbox" selected={mode === 'email'} onPress={() => setMode('email')} />
        <Chip label="After they verify" selected={mode === 'verified'} onPress={() => setMode('verified')} />
      </View>

      <Animated.View key={mode} entering={FadeIn.duration(250)} style={styles.paper}>
        <LinearGradient
          colors={[palette.pink, palette.blue, palette.yellow]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.masthead}>
          <Logo size={20} />
          <Text variant="caption" color={colors.inkMuted} style={{ marginTop: space.lg }}>
            The {monthName(now)} issue
          </Text>
          <Text variant="display" style={{ marginTop: 4 }}>
            {names}’s {monthName(now)}
          </Text>
          {children[0] ? (
            <Text variant="small" color={colors.inkMuted}>
              {children.map((c) => `${c.name}, ${ageLabel(new Date(c.dob), now).toLowerCase()}`).join(' · ')}
            </Text>
          ) : null}
        </LinearGradient>

        <View style={{ padding: space.xl, gap: space.xxl }}>
          {items.length === 0 ? (
            <Text variant="body" color={colors.inkMuted} align="center">
              Your moments will appear here as you add them.
            </Text>
          ) : (
            items.map((m) => (
              <View key={m.id} style={{ gap: space.md }}>
                {m.prompt ? (
                  <Text variant="title" style={{ fontFamily: 'Fraunces_600SemiBold_Italic', fontSize: 19 }}>
                    {m.prompt}
                  </Text>
                ) : null}
                {m.text ? (
                  <Text variant="lead" style={{ fontFamily: 'Fraunces_400Regular_Italic', fontSize: 17, lineHeight: 26 }}>
                    {m.text}
                  </Text>
                ) : null}
                {m.photos.length ? (
                  <View style={styles.tiles}>
                    {m.photos.map((uri, i) => (
                      <View key={uri + i} style={styles.tile}>
                        <Image
                          source={{ uri }}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                          blurRadius={blurred ? 40 : 0}
                          transition={300}
                        />
                        {blurred && i === 0 ? (
                          <View style={styles.tileOverlay}>
                            <Text variant="bodyBold" style={{ fontSize: 12 }}>
                              🔒 Photos are encrypted on Baby Boop. Tap to view
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))
          )}

          <View style={styles.reactions}>
            <Text variant="small" color={colors.inkMuted} align="center">
              Send {parentName || 'them'} some love
            </Text>
            <View style={{ flexDirection: 'row', gap: space.md, justifyContent: 'center' }}>
              {['❤️', '😍', '🥹', '😂', '👏'].map((e) => (
                <View key={e} style={styles.reaction}>
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text variant="small" color={colors.inkFaint}>
              With love from {parentName || 'us'}
            </Text>
            <Text variant="caption" color={colors.inkFaint} style={{ fontSize: 10 }}>
              Made with Baby Boop · Start your own
            </Text>
          </View>
        </View>
      </Animated.View>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  masthead: { padding: space.xl, gap: 2 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: {
    width: '48.5%',
    aspectRatio: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSoft,
  },
  tileOverlay: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  reactions: {
    gap: space.md,
    paddingTop: space.xl,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  reaction: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
