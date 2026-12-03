import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Checkout } from '@/components/Checkout';
import { ThreadIcon } from '@/components/Thread';
import { Button, Field, haptic, PressableScale, Rise, Text } from '@/components/ui';
import { PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

type Cycle = 'yearly' | 'monthly';

/**
 * "Sponsor Ava's newsletter": any circle member can pay for Pro. Reached from
 * locked months in the Library, the trial-ending email to the circle, and the
 * reader view. Checkout is mocked.
 */
export default function Sponsor() {
  const { as } = useLocalSearchParams<{ as?: string }>();
  const { children, parentName, plan, proSource, proUntil, grantPro } = useStore();
  const child = children[0]?.name ?? 'Ava';
  const [cycle, setCycle] = useState<Cycle>('yearly');
  const [who, setWho] = useState(as ?? '');
  const [step, setStep] = useState<'pick' | 'pay' | 'done'>('pick');
  const price = cycle === 'yearly' ? PRICING.pro.yearly : PRICING.pro.monthly;
  const already = plan === 'pro' && proSource && proSource.kind !== 'trial' && proSource.kind !== 'self';

  return (
    <AppScreen back tabs={false} kicker={`Sponsor ${child}’s newsletter`} title={step === 'done' ? 'You’re a' : 'Keep every'} italic={step === 'done' ? 'star.' : 'memory open.'} right={<View />}>
      {step === 'pick' ? (
        <Rise index={1} style={{ gap: space.lg }}>
          {already ? (
            <View style={styles.note}>
              <Text variant="small">
                Pro is already sponsored by {proSource?.by ?? 'someone in the circle'} until{' '}
                {proUntil ? new Date(proUntil).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'next year'}. Sponsoring adds time on top.
              </Text>
            </View>
          ) : null}
          <Text variant="lead" color={colors.inkMuted}>
            Pro opens every photo and video of {child} from every month, for everyone in the circle. {parentName || 'The family'} will know it was you.
          </Text>
          {(['yearly', 'monthly'] as Cycle[]).map((c) => (
            <PressableScale
              key={c}
              onPress={() => {
                haptic.tap();
                setCycle(c);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: cycle === c }}
              scaleTo={0.99}
              style={[styles.option, cycle === c && styles.optionOn]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{c === 'yearly' ? 'A year of Pro' : 'Month by month'}</Text>
                <Text variant="small" color={colors.inkMuted}>
                  {c === 'yearly' ? 'Best value. We’ll remind you before it renews.' : 'Cancel whenever you like.'}
                </Text>
              </View>
              <Text variant="bodyBold">{c === 'yearly' ? `${PRICING.pro.yearly}` : `${PRICING.pro.monthly}/mo`}</Text>
            </PressableScale>
          ))}
          <Field label="Your name, as the family will see it" placeholder="e.g. Grandma Sue" value={who} onChangeText={setWho} autoCapitalize="words" />
          <Button label={`Sponsor for ${price}`} disabled={who.trim().length < 2} onPress={() => setStep('pay')} />
          <Button kind="ghost" label="Or chip in with the family" onPress={() => router.push({ pathname: '/gift', params: { pick: 'chip-in' } })} />
        </Rise>
      ) : null}

      {step === 'pay' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Checkout
            amount={price}
            label={`Pro for ${child}’s family, ${cycle === 'yearly' ? 'a year' : 'monthly'}`}
            onPaid={() => {
              grantPro(cycle === 'yearly' ? 12 : 1, { kind: 'sponsor', by: who.trim() });
              setStep('done');
            }}
          />
        </Animated.View>
      ) : null}

      {step === 'done' ? (
        <Animated.View entering={FadeIn.duration(400)} style={{ gap: space.lg }}>
          <View style={styles.card}>
            <ThreadIcon name="circle" size={40} color={colors.accent} />
            <Text variant="body" align="center">
              Every photo of {child} is open again, for everyone. We’ve sent {parentName || 'the family'} a note to say it was you.
            </Text>
          </View>
          <Text variant="caption" color={colors.inkMuted}>
            What happens next
          </Text>
          {[
            `${parentName || 'The parents'} get a thank-you email with your name on it.`,
            'The circle sees “Sponsored by ' + who.trim() + '” on the next issue.',
            cycle === 'yearly' ? 'Seven days before it renews, you and the parents each get a reminder.' : 'You can stop any time from the email footer.',
          ].map((t) => (
            <Text key={t} variant="body">
              • {t}
            </Text>
          ))}
          <Button label="See the Library" onPress={() => router.replace('/library')} />
        </Animated.View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.xl, borderRadius: radii.xl, borderWidth: 2, borderColor: colors.hairline, backgroundColor: colors.surface },
  optionOn: { borderColor: colors.ink, backgroundColor: colors.surfaceTint },
  title: { fontFamily: fonts.display, fontSize: 20, color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: space.md, alignItems: 'center', borderWidth: 1, borderColor: colors.hairline },
  note: { backgroundColor: colors.successSoft, borderRadius: radii.md, padding: space.md },
});
