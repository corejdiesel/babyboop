import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThreadIcon } from './Thread';
import { Button, Field, haptic, Text } from './ui';
import { colors, radii, space } from '@/theme/tokens';

/**
 * Mocked checkout. Looks like the Stripe Payment Element will, prefilled with
 * Stripe's public test card, and never takes money. Swap for Stripe Checkout
 * (test mode first) once Joe has an account.
 */
// TODO(real): STRIPE — replace with Stripe Payment Element / Checkout Session (web) and StoreKit IAP for digital goods in the iOS app. See docs/MORNING_RUNBOOK.md §Payments.
export function Checkout({ amount, label, onPaid }: { amount: string; label: string; onPaid: () => void }) {
  const [name, setName] = useState('');
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [exp, setExp] = useState('12 / 34');
  const [cvc, setCvc] = useState('123');
  const [busy, setBusy] = useState(false);
  const ok = name.trim().length > 1 && card.replace(/\s/g, '').length >= 15 && exp.length >= 5 && cvc.length >= 3;

  return (
    <View style={styles.box}>
      <View style={styles.test}>
        <Text variant="small" color={colors.warn} style={{ fontFamily: 'HankenGrotesk_500Medium' }}>
          Test mode · no money is taken
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text variant="bodyBold">{label}</Text>
        <Text variant="title">{amount}</Text>
      </View>
      <Field label="Name on card" value={name} onChangeText={setName} placeholder="e.g. Sue Hughes" autoComplete="cc-name" />
      <Field label="Card number" value={card} onChangeText={setCard} keyboardType="number-pad" autoComplete="cc-number" />
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Field label="Expiry" value={exp} onChangeText={setExp} autoComplete="cc-exp" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="CVC" value={cvc} onChangeText={setCvc} keyboardType="number-pad" autoComplete="cc-csc" />
        </View>
      </View>
      {busy ? (
        <Animated.View entering={FadeIn} style={styles.busy}>
          <ActivityIndicator color={colors.ink} />
          <Text variant="bodyBold">Paying securely…</Text>
        </Animated.View>
      ) : (
        <Button
          label={`Pay ${amount}`}
          disabled={!ok}
          onPress={() => {
            setBusy(true);
            setTimeout(() => {
              haptic.success();
              onPaid();
            }, 900);
          }}
        />
      )}
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
        <ThreadIcon name="lock" size={14} color={colors.inkMuted} draw={false} />
        <Text variant="small" color={colors.inkMuted}>
          Payments by Stripe. We never see your card.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: space.md, borderWidth: 1, borderColor: colors.hairline },
  test: { alignSelf: 'flex-start', backgroundColor: colors.warnSoft, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  busy: { flexDirection: 'row', gap: space.sm, alignItems: 'center', justifyContent: 'center', height: 54 },
});
