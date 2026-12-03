import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Button, haptic, PressableScale, Rise, Text } from '@/components/ui';
import { LIMITS, PRICING, trialLabel } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const PLANS = [
  {
    id: 'lite',
    name: 'Lite',
    price: 'Free',
    per: 'always',
    tint: colors.surfaceSoft,
    perks: [`Up to ${LIMITS.litePhotosPerIssue} photos an issue`, 'The last 3 months in full, one photo from each older month', 'Voice notes and sounds', 'Unlimited family readers'],
    missing: ['No video'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: PRICING.pro.monthly,
    per: `a month, or ${PRICING.pro.yearly} a year`,
    tint: colors.surfaceTint,
    perks: ['Every photo from every month, all time', 'Video clips as well as photos', 'Unlimited photos', 'Private albums just for you two', '20% off printed books'],
    missing: [],
  },
  {
    id: 'inbox',
    name: '{name}’s inbox',
    price: PRICING.childInbox.monthly,
    per: 'a month, add-on',
    tint: '#E6F2FC',
    perks: ['{handle} reserved', 'Every issue and letter delivered there', 'Hand it over when they’re ready'],
    missing: [],
  },
  {
    id: 'post',
    name: 'Post edition',
    price: PRICING.postEdition.monthly,
    per: 'a month, gifted',
    tint: '#F8F6D2',
    perks: ['A printed issue through Grandma’s door', 'Grandparents can pay for it', 'Turn printing off any time in Settings'],
    missing: [],
  },
];

/** Plans and the child-email upsell. Preview only: no payment is taken. */
export default function Premium() {
  const { children, setPlan, parentName } = useStore();
  const { gift } = useLocalSearchParams<{ gift?: string }>();
  const name = children[0]?.name ?? 'Ava';
  const handle = `${name.toLowerCase()}@babyboop.me`;
  const plan = useStore((st) => st.plan);
  const [pick, setPick] = useState('pro');
  const fill = (s: string) => s.replaceAll('{name}', name).replaceAll('{handle}', handle);

  return (
    <AppScreen back tabs={false} kicker={gift ? `Gift Pro to ${parentName || 'the family'}` : 'Lite or Pro'} title={gift ? 'Give them' : 'A little more,'} italic={gift ? 'every memory.' : 'for a lifetime.'} right={<View />}>
      <Rise index={1} style={{ gap: space.md }}>
        {PLANS.map((p) => {
          const on = pick === p.id;
          return (
            <PressableScale
              key={p.id}
              onPress={() => {
                haptic.tap();
                setPick(p.id);
              }}
              scaleTo={0.99}
              style={[styles.plan, { backgroundColor: p.tint }, on && styles.planOn]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={styles.name}>{fill(p.name)}</Text>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
              </View>
              <Text variant="bodyBold">
                {p.price} <Text variant="small" color={colors.inkMuted}>{p.per}</Text>
              </Text>
              {on || p.id === 'lite' || p.id === 'pro' ? (
                <Animated.View entering={FadeIn.duration(200)} style={{ gap: 6, marginTop: 4 }}>
                  {p.perks.map((perk) => (
                    <Text key={perk} variant="small">
                      ✓ {fill(perk)}
                    </Text>
                  ))}
                  {p.missing.map((m) => (
                    <Text key={m} variant="small" color={colors.inkMuted}>
                      ✕ {m}
                    </Text>
                  ))}
                </Animated.View>
              ) : null}
              {plan === p.id ? (
                <Text variant="caption" color={colors.success} style={{ marginTop: 6 }}>
                  Your plan
                </Text>
              ) : null}
            </PressableScale>
          );
        })}
      </Rise>
      <Rise index={2} style={{ gap: space.sm }}>
        <Button
          label={gift ? 'Gift Pro to the family' : pick === 'post' ? 'Ask the grandparents' : pick === 'lite' ? 'Stay on Lite' : pick === 'inbox' ? `Reserve ${handle}` : `Try Pro free for ${trialLabel}`}
          onPress={() => {
            haptic.success();
            if (gift) return router.push('/sponsor');
            if (pick === 'pro' || pick === 'lite') setPlan(pick);
            router.back();
          }}
        />
        <Text variant="small" color={colors.inkFaint} align="center">
          Anyone in the circle can pay for Pro, not just parents. Preview: no payment is taken.
        </Text>
      </Rise>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  plan: { borderRadius: radii.xl, padding: space.xl, gap: 4, borderWidth: 2, borderColor: 'transparent' },
  planOn: { borderColor: colors.ink },
  name: { fontFamily: fonts.display, fontSize: 22, color: colors.ink },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.inkFaint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.ink },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ink },
});
