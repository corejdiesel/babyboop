import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Checkout } from '@/components/Checkout';
import { Button, Chip, Field, haptic, Rise, Text } from '@/components/ui';
import { PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const TAKEN = ['ava', 'leo', 'olivia', 'noah', 'amelia', 'oliver', 'isla', 'george'];
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.{2,}/g, '.').slice(0, 30);

/**
 * The child's own address: receive-only until handover. Every issue and sealed
 * letter lands there, so on their 18th (or whenever) they get the keys to
 * their whole childhood. TODO(real): mail domain + inbound routing (see runbook).
 */
export default function Inbox() {
  const { children, inboxes, setInbox } = useStore();
  const [childId, setChildId] = useState(children[0]?.id ?? '');
  const child = children.find((c) => c.id === childId);
  const existing = inboxes.find((i) => i.childId === childId);
  const first = (child?.name ?? 'ava').toLowerCase();
  const [forward, setForward] = useState(true);
  const [step, setStep] = useState<'pick' | 'pay' | 'done'>(existing ? 'done' : 'pick');
  const [handle, setHandle] = useState(existing?.handle ?? (TAKEN.includes(first) ? `${first}.rose` : first));
  const h = clean(handle);
  const taken = TAKEN.includes(h);
  const ideas = [`${first}.rose`, `${first}${child ? new Date(child.dob).getFullYear() : ''}`, `little.${first}`].filter((x) => !TAKEN.includes(x));
  const dob = new Date(child?.dob ?? '2026-01-01');
  const handover = new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate());

  return (
    <AppScreen back tabs={false} kicker={`${child?.name ?? 'Their'}’s own inbox`} title="An address" italic="for life." right={<View />}>
      {children.length > 1 ? (
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {children.map((c) => (
            <Chip key={c.id} label={c.name} selected={c.id === childId} onPress={() => setChildId(c.id)} />
          ))}
        </View>
      ) : null}

      {step === 'pick' ? (
        <Rise index={1} style={{ gap: space.lg }}>
          <Text variant="lead" color={colors.inkMuted}>
            Every issue, letter and photo lands here too. It only receives, so nobody can email {child?.name ?? 'them'} until you hand it over.
          </Text>
          <View style={styles.addr}>
            <Field value={handle} onChangeText={setHandle} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Address" style={{ fontFamily: fonts.bodyHeavy, fontSize: 18 }} />
            <Text variant="bodyBold" color={colors.inkMuted}>
              @babyboop.me
            </Text>
          </View>
          <Animated.View key={`${h}${taken}`} entering={FadeIn.duration(180)}>
            <Text variant="small" color={taken || h.length < 3 ? colors.danger : colors.success}>
              {h.length < 3 ? 'At least 3 letters.' : taken ? `${h}@babyboop.me is taken. How about one of these?` : `${h}@babyboop.me is free ✓`}
            </Text>
          </Animated.View>
          {taken ? (
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              {ideas.map((x) => (
                <Chip key={x} label={x} onPress={() => setHandle(x)} />
              ))}
            </View>
          ) : null}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyBold">Forward a copy to me</Text>
              <Text variant="small" color={colors.inkMuted}>
                So you can see what’s arriving.
              </Text>
            </View>
            <Switch value={forward} onValueChange={setForward} trackColor={{ true: colors.accent, false: colors.hairline }} accessibilityLabel="Forward a copy to me" />
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyBold">Hand over on</Text>
              <Text variant="small" color={colors.inkMuted}>
                Their 18th birthday, {handover.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. You can change it any time.
              </Text>
            </View>
          </View>
          <Button label={`Reserve it · ${PRICING.childInbox.monthly} a month`} disabled={taken || h.length < 3} onPress={() => setStep('pay')} />
        </Rise>
      ) : null}

      {step === 'pay' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Checkout
            amount={PRICING.childInbox.monthly}
            label={`${h}@babyboop.me, monthly`}
            onPaid={() => {
              setInbox({ childId, handle: h, forwardTo: forward ? 'me' : undefined, handoverAt: handover.toISOString() });
              setStep('done');
            }}
          />
        </Animated.View>
      ) : null}

      {step === 'done' ? (
        <Animated.View entering={FadeIn.duration(400)} style={styles.card}>
          <Text variant="caption" color={colors.inkMuted}>
            Reserved for {child?.name}
          </Text>
          <Text style={styles.big} selectable>
            {(existing?.handle ?? h)}@babyboop.me
          </Text>
          <Text variant="small" color={colors.inkMuted} align="center">
            Receive-only. This month’s issue will be its first email. Handover on {new Date(existing?.handoverAt ?? handover).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}.
          </Text>
          <Button
            small
            kind="secondary"
            label="Hand it over now"
            onPress={() => {
              haptic.tap();
              router.push('/capsule');
            }}
          />
        </Animated.View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  addr: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg },
  card: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: space.md, alignItems: 'center', borderWidth: 1, borderColor: colors.hairline },
  big: { fontFamily: fonts.display, fontSize: 24, color: colors.ink, textAlign: 'center' },
});
