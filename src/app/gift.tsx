import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Checkout } from '@/components/Checkout';
import { Button, Chip, Field, haptic, PressableScale, Rise, Text } from '@/components/ui';
import { makeGiftCode } from '@/lib/giftcode';
import { CHIP_IN, GIFTS, type GiftId, pounds } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

type Step = 'pick' | 'details' | 'pay' | 'done';

/**
 * Buy a gift for a family: a year of Pro, Pro plus the book, the grandparent
 * bundle, or chip in to a shared pot. Checkout is mocked (test mode).
 */
export default function Gift() {
  const params = useLocalSearchParams<{ pick?: string }>();
  const { children, parentName, pot, recordGift, chipIn, grantPro } = useStore();
  const child = children[0]?.name ?? 'Ava';
  const family = parentName ? `${parentName}’s family` : `${child}’s family`;
  const [pick, setPick] = useState<GiftId>((params.pick as GiftId) || 'first-year');
  const [step, setStep] = useState<Step>(params.pick ? 'details' : 'pick');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState(parentName || '');
  const [message, setMessage] = useState('');
  const [amount, setAmount] = useState<number>(CHIP_IN.suggested[1]);
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  const gift = GIFTS.find((g) => g.id === pick);
  const potTotal = pot.reduce((n, c) => n + c.pence, 0);
  const chipping = pick === 'chip-in';
  const price = chipping ? pounds(amount) : gift?.price ?? '';

  const paid = () => {
    if (chipping) {
      chipIn({ by: from.trim(), pence: amount, note: message.trim() || undefined });
      if (potTotal + amount >= CHIP_IN.goalPence && potTotal < CHIP_IN.goalPence) grantPro(12, { kind: 'pot', by: 'the family pot' });
    } else {
      const c = makeGiftCode(pick as Exclude<GiftId, 'chip-in'>);
      setCode(c);
      recordGift({ giftId: pick, code: c, from: from.trim(), to: to.trim() || family, message: message.trim() || undefined });
    }
    setStep('done');
  };

  return (
    <AppScreen back tabs={false} kicker="Give a gift" title={step === 'done' ? 'Thank you,' : 'The gift they’ll'} italic={step === 'done' ? `${from.trim() || 'lovely'}.` : 'open every month.'} right={<View />}>
      {step === 'pick' ? (
        <Rise index={1} style={{ gap: space.md }}>
          {GIFTS.map((g) => (
            <GiftCard key={g.id} on={pick === g.id} title={g.name} price={g.price} blurb={g.blurb} includes={g.includes} onPress={() => setPick(g.id)} />
          ))}
          <GiftCard
            on={chipping}
            title={CHIP_IN.name}
            price="Any amount"
            blurb={`Everyone puts something in. At ${pounds(CHIP_IN.goalPence)} the family gets a year of Pro.`}
            includes={[`${pounds(potTotal)} in the pot so far`]}
            onPress={() => setPick('chip-in')}
          />
          <Button label="Continue" onPress={() => setStep('details')} />
          <Button kind="ghost" label="I have a gift code" onPress={() => router.push('/redeem')} />
        </Rise>
      ) : null}

      {step === 'details' ? (
        <Animated.View entering={FadeInDown.duration(300)} style={{ gap: space.lg }}>
          <PressableScale onPress={() => setStep('pick')} style={styles.summary} scaleTo={0.99}>
            <View style={{ flex: 1 }}>
              <Text variant="caption" color={colors.inkMuted}>
                Your gift
              </Text>
              <Text style={styles.title}>{chipping ? CHIP_IN.name : gift?.name}</Text>
            </View>
            <Text variant="bodyBold" color={colors.accent}>
              Change
            </Text>
          </PressableScale>
          {chipping ? (
            <View style={{ gap: space.md }}>
              <PotBar total={potTotal} />
              <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                {CHIP_IN.suggested.map((p) => (
                  <Chip key={p} label={pounds(p)} selected={amount === p} onPress={() => setAmount(p)} />
                ))}
              </View>
            </View>
          ) : null}
          <Field label="Your name" placeholder="e.g. Grandma Sue" value={from} onChangeText={setFrom} autoCapitalize="words" />
          {!chipping ? <Field label="Who it’s for" placeholder="e.g. Alison and Tom" value={to} onChangeText={setTo} autoCapitalize="words" /> : null}
          <Field label="A note (optional)" placeholder={`For ${child}’s first year, with love`} value={message} onChangeText={setMessage} multiline />
          <Button label={`Continue to pay ${price}`} disabled={from.trim().length < 2} onPress={() => setStep('pay')} />
        </Animated.View>
      ) : null}

      {step === 'pay' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Checkout amount={price} label={chipping ? `Chip in for ${family}` : gift?.name ?? 'Gift'} onPaid={paid} />
        </Animated.View>
      ) : null}

      {step === 'done' ? (
        <Animated.View entering={FadeIn.duration(400)} style={{ gap: space.lg }}>
          {chipping ? (
            <View style={styles.card}>
              <Text variant="body">
                You put {pounds(amount)} in the pot for {family}. We’ve let them know.
              </Text>
              <PotBar total={potTotal} />
              {potTotal >= CHIP_IN.goalPence ? (
                <Text variant="bodyBold" color={colors.success}>
                  The pot is full. Pro is on for a year 🎉
                </Text>
              ) : (
                <Text variant="small" color={colors.inkMuted}>
                  Share the pot with the rest of the circle so they can chip in too.
                </Text>
              )}
            </View>
          ) : (
            <View style={[styles.card, { alignItems: 'center' }]}>
              <Text variant="caption" color={colors.inkMuted}>
                Gift code
              </Text>
              <Text style={styles.code} selectable accessibilityLabel={`Gift code ${code.split('').join(' ')}`}>
                {code}
              </Text>
              <Text variant="small" color={colors.inkMuted} align="center">
                We’ve emailed a gift card to you. Pass it on, or we can send it to {to.trim() || 'them'} on the day you choose.
              </Text>
              <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
                <Button
                  small
                  kind="secondary"
                  label={copied ? 'Copied' : 'Copy code'}
                  onPress={async () => {
                    await Clipboard.setStringAsync(code).catch(() => {});
                    haptic.tap();
                    setCopied(true);
                  }}
                />
                <Button small label="Redeem it now" onPress={() => router.push({ pathname: '/redeem', params: { code } })} />
              </View>
            </View>
          )}
          <Button kind="ghost" label="Done" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </Animated.View>
      ) : null}
    </AppScreen>
  );
}

function GiftCard({ on, title, price, blurb, includes, onPress }: { on: boolean; title: string; price: string; blurb: string; includes: string[]; onPress: () => void }) {
  return (
    <PressableScale
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      scaleTo={0.99}
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      style={[styles.card, on && styles.cardOn]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={styles.title}>{title}</Text>
        <Text variant="bodyBold">{price}</Text>
      </View>
      <Text variant="small" color={colors.inkMuted}>
        {blurb}
      </Text>
      {on
        ? includes.map((x) => (
            <Text key={x} variant="small">
              ✓ {x}
            </Text>
          ))
        : null}
    </PressableScale>
  );
}

export function PotBar({ total }: { total: number }) {
  const pct = Math.min(1, total / CHIP_IN.goalPence);
  return (
    <View style={{ gap: 6 }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: CHIP_IN.goalPence, now: total }}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(4, pct * 100)}%` }]} />
      </View>
      <Text variant="small" color={colors.inkMuted}>
        {pounds(total)} of {pounds(CHIP_IN.goalPence)} for a year of Pro
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: 6, borderWidth: 2, borderColor: colors.hairline },
  cardOn: { borderColor: colors.ink, backgroundColor: colors.surfaceTint },
  title: { fontFamily: fonts.display, fontSize: 21, color: colors.ink },
  summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg },
  code: { fontFamily: fonts.bodyHeavy, fontSize: 26, letterSpacing: 2, color: colors.ink, marginVertical: space.sm },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceSoft, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.accent },
});
