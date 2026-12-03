import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Button, haptic, PressableScale, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const PLANS = [
  {
    id: 'plus',
    name: 'Plus',
    price: '£2.99',
    per: 'a month',
    tint: colors.surfaceTint,
    perks: ['Unlimited photos and sounds', 'Private albums just for you two', '{name}’s own inbox included', '20% off printed books'],
  },
  {
    id: 'inbox',
    name: '{name}’s inbox',
    price: '£1.99',
    per: 'a month',
    tint: '#EEF6FE',
    perks: ['{handle} reserved', 'Every issue and letter delivered there', 'Hand it over when they’re ready'],
  },
  {
    id: 'post',
    name: 'Post edition',
    price: '£4.99',
    per: 'a month, gifted',
    tint: '#FFF9E6',
    perks: ['A printed issue through Grandma’s door', 'Grandparents can pay for it', 'Turn printing off any time in Settings'],
  },
];

/** Plans and the child-email upsell. Preview only: no payment is taken. */
export default function Premium() {
  const { children, setPlan } = useStore();
  const name = children[0]?.name ?? 'Ava';
  const handle = `${name.toLowerCase()}@babyboop.me`;
  const [pick, setPick] = useState('plus');
  const fill = (s: string) => s.replaceAll('{name}', name).replaceAll('{handle}', handle);

  return (
    <AppScreen back tabs={false} kicker="Baby Boop Plus" title="A little more," italic="for a lifetime." right={<View />}>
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
              {on ? (
                <Animated.View entering={FadeIn.duration(200)} style={{ gap: 6, marginTop: 4 }}>
                  {p.perks.map((perk) => (
                    <Text key={perk} variant="small">
                      ✓ {fill(perk)}
                    </Text>
                  ))}
                </Animated.View>
              ) : null}
            </PressableScale>
          );
        })}
      </Rise>
      <Rise index={2} style={{ gap: space.sm }}>
        <Button
          label={pick === 'post' ? 'Ask the grandparents' : 'Try free for 30 days'}
          onPress={() => {
            haptic.success();
            if (pick !== 'post') setPlan('plus');
            router.back();
          }}
        />
        <Text variant="small" color={colors.inkFaint} align="center">
          Preview: no payment is taken. Prices are being tested.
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
