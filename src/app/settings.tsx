import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { haptic, PressableScale, Rise, Text } from '@/components/ui';
import { SEND_DAY_LABEL } from '@/lib/dates';
import { helperRuntime } from '@/lib/helper';
import { LIMITS, PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, motion, radii, space } from '@/theme/tokens';

/**
 * Settings and privacy. The privacy model (Joe, 3 Dec 2026): photos and sounds
 * end-to-end encrypted; words encrypted in storage but readable by our
 * servers so the opt-in helper can work; nothing ever used for training.
 * This build is a preview: encryption is designed, not switched on, and says so.
 */
export default function Settings() {
  const { parentName, children, sendDay, aiHelper, setAiHelper, allowPrinting, setAllowPrinting, plan, reset, notify, setNotify, proSource, proUntil } = useStore();
  const [showCode, setShowCode] = useState(false);
  const runtime = helperRuntime();

  return (
    <AppScreen back tabs={false} kicker="Settings" title="Private by" italic="design." right={<View />}>
      <Rise index={1} style={styles.preview}>
        <Text variant="small" color={colors.ink}>
          <Text variant="small" style={{ fontFamily: 'HankenGrotesk_500Medium' }}>
            Preview build.{' '}
          </Text>
          Encryption below is how Baby Boop will work at launch. Right now everything stays on this device.
        </Text>
      </Rise>

      <Rise index={2} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          What’s protected, and how
        </Text>
        <Group>
          <Row icon="🖼" title="Photos and sounds" sub="End-to-end encrypted. Only verified phones in your circle hold the keys. Our team can’t open them." />
          <Row icon="✍️" title="Words and transcripts" sub="Encrypted in storage. Never sold, never used to train AI." />
          <Row
            icon="✨"
            title="Writing helper"
            sub={
              aiHelper
                ? runtime === 'device'
                  ? 'On. Runs on this phone, so your words don’t leave it.'
                  : 'On. This phone can’t run it, so it uses our server, for words only.'
                : 'Off. Turns voice notes into tidy paragraphs and suggests follow-ups.'
            }
            right={<Toggle on={aiHelper} onChange={setAiHelper} />}
          />
          <Row
            icon="🖨"
            title="Allow printing"
            sub={allowPrinting ? 'Your circle can view, save and order prints or posted issues.' : 'Off. Your circle can view photos but not save or print them.'}
            right={<Toggle on={allowPrinting} onChange={setAllowPrinting} />}
          />
        </Group>
      </Rise>

      <Rise index={3} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          Your keys
        </Text>
        <Group>
          {/* TODO(real): CRYPTO — show the real code from makeRecoveryCode() once, at setup, and store only the wrapped key. */}
          <Row
            icon="🗝"
            title="Recovery code"
            sub={showCode ? 'PEAR · MOON · 4271 · OTTER · 9KQ2' : 'Keep it somewhere safe. It’s the only way back in if you lose every device.'}
            right={
              <PressableScale onPress={() => setShowCode((s) => !s)}>
                <Text variant="bodyBold" color={colors.accent} style={{ fontSize: 14 }}>
                  {showCode ? 'Hide' : 'Show'}
                </Text>
              </PressableScale>
            }
          />
          <Row icon="📱" title="This phone" sub="Added today · holds a key" />
          <Row icon="💻" title="Add another device" sub="Scan a code from this phone to add a key" right={<Text color={colors.inkFaint}>›</Text>} />
        </Group>
      </Rise>

      <Rise index={4} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          Your newsletter
        </Text>
        <Group>
          <Row icon="🙂" title={parentName || 'You'} sub={children.map((c) => c.name).join(', ') || 'No little ones yet'} />
          <Row icon="📮" title="Send day" sub={SEND_DAY_LABEL[sendDay]} />
          <Row
            icon="🌸"
            title={plan === 'pro' ? 'Baby Boop Pro' : 'Lite plan'}
            sub={
              plan === 'pro'
                ? proSource && proSource.kind !== 'self'
                  ? `${proSource.kind === 'trial' ? 'Free trial' : `Sponsored by ${proSource.by ?? 'your circle'}`}${proUntil ? ` until ${new Date(proUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}`
                  : `Photos and video, every month, private albums · ${PRICING.pro.monthly} a month`
                : `Photos only, ${LIMITS.litePhotosPerIssue} an issue, last 3 months in full`
            }
            right={
              plan === 'pro' ? null : (
                <PressableScale onPress={() => router.push('/premium')} style={styles.upgrade}>
                  <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 13 }}>
                    Upgrade
                  </Text>
                </PressableScale>
              )
            }
          />
        </Group>
      </Rise>

      <Rise index={5} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          Notifications
        </Text>
        <Group>
          <Row icon="🔔" title="Push notifications" sub={notify.push ? 'A nudge the day before your issue goes out, and when someone comments.' : 'Off. We’ll only email you.'} right={<Toggle on={notify.push} onChange={(v) => setNotify({ push: v })} />} />
          <Row icon="📅" title="On this day" sub="A little look back at the same day last year." right={<Toggle on={notify.onThisDay} onChange={(v) => setNotify({ onThisDay: v })} />} />
          <Row icon="❤️" title="Reactions and comments" sub="A daily round-up, never one buzz per heart." right={<Toggle on={notify.reactions} onChange={(v) => setNotify({ reactions: v })} />} />
        </Group>
      </Rise>

      <Rise index={6} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          Gifts and your data
        </Text>
        <Group>
          <Link icon="🎁" title="Redeem a gift code" to="/redeem" />
          <Link icon="💌" title="Give Baby Boop as a gift" to="/gift" />
          <Link icon="📦" title="Export everything" sub="Every photo, sound, video and word, as a zip" to="/export" />
          <Link icon="📄" title="Privacy policy" to="/privacy" />
          <Link icon="📄" title="Terms" to="/terms" />
        </Group>
      </Rise>

      <Rise index={7} style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          Internal (preview only)
        </Text>
        <Group>
          <Link icon="✉️" title="Email templates" to="/emails" />
          <Link icon="📊" title="Ops and storage costs" to="/ops" />
          <Link icon="👀" title="Who’s seen what" to="/engagement" />
        </Group>
      </Rise>

      <Rise index={8}>
        <PressableScale
          onPress={() => {
            reset();
            router.replace('/welcome');
          }}
          style={styles.reset}>
          <Text variant="bodyBold" color={colors.danger} style={{ fontSize: 14 }}>
            Start again (clears this device)
          </Text>
        </PressableScale>
      </Rise>
    </AppScreen>
  );
}

function Link({ icon, title, sub, to }: { icon: string; title: string; sub?: string; to: string }) {
  return (
    <PressableScale onPress={() => router.push(to as never)} scaleTo={0.99} accessibilityRole="link">
      <Row icon={icon} title={title} sub={sub ?? ''} right={<Text color={colors.inkFaint}>›</Text>} />
    </PressableScale>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

function Row({ icon, title, sub, right }: { icon: string; title: string; sub: string; right?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={{ fontSize: 18, width: 26 }}>{icon}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyBold">{title}</Text>
        {sub ? (
          <Text variant="small" color={colors.inkMuted}>
            {sub}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange?: (v: boolean) => void }) {
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(on ? 20 : 0, motion.spring) }] }));
  return (
    <PressableScale
      onPress={() => {
        haptic.tap();
        onChange?.(!on);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      style={[styles.toggle, on && { backgroundColor: colors.accent }]}>
      <Animated.View style={[styles.knob, knob]} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  preview: { backgroundColor: colors.yellow, borderRadius: radii.md, padding: space.md },
  group: { borderRadius: radii.lg, borderWidth: 1, borderColor: colors.hairline, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderBottomWidth: 1, borderBottomColor: colors.hairline, backgroundColor: colors.surface },
  toggle: { width: 48, height: 28, borderRadius: 14, backgroundColor: colors.hairline, padding: 2 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  upgrade: { backgroundColor: colors.ink, borderRadius: radii.pill, paddingHorizontal: 14, height: 34, justifyContent: 'center' },
  reset: { alignSelf: 'center', padding: space.md },
});
