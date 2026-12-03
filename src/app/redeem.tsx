import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Button, Field, haptic, Rise, Text } from '@/components/ui';
import { readGiftCode } from '@/lib/giftcode';
import { GIFTS } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';
import { ThreadIcon } from '@/components/Thread';

/** Redeem a gift code. Forgiving about case, spaces and dashes; the checksum catches typos. */
export default function Redeem() {
  const params = useLocalSearchParams<{ code?: string }>();
  const { gifts, grantPro, redeemGift, proUntil } = useStore();
  const [input, setInput] = useState(params.code ?? '');
  const [done, setDone] = useState(false);
  const parsed = readGiftCode(input);
  const gift = parsed ? GIFTS.find((g) => g.id === parsed.kind) : undefined;
  const record = parsed ? gifts.find((g) => g.code === parsed.code) : undefined;
  const used = !!record?.redeemed;
  const typed = input.replace(/[^0-9a-z]/gi, '').length;

  const hint = !typed
    ? 'It’s on the gift card or email: BOOP-XXXX-XXXX.'
    : !parsed
      ? typed >= 12
        ? 'That code doesn’t look right. Check for a mistyped letter.'
        : 'Keep going…'
      : used
        ? 'This code has already been used.'
        : `${gift?.name ?? 'A gift'}${record ? ` from ${record.from}` : ''} ✓`;

  return (
    <AppScreen back tabs={false} title={done ? 'Pro is on.' : 'Open your'} italic={done ? 'Enjoy every photo.' : 'gift.'} right={<View />}>
      {done ? (
        <Animated.View entering={ZoomIn.springify()} style={styles.card}>
          <ThreadIcon name="capsule" size={48} color={colors.pinkDeep} />
          <Text variant="body" align="center">
            {gift?.name ?? 'Your gift'} is applied. Pro runs until{' '}
            {proUntil ? new Date(proUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'next year'}.
            {record ? ` We’ve told ${record.from} you opened it.` : ''}
          </Text>
          {gift?.id !== 'first-year' ? (
            <Text variant="small" color={colors.inkMuted} align="center">
              The book is ordered automatically when the year is up. You’ll get to check it first.
            </Text>
          ) : null}
          <Button label="Go to the Library" onPress={() => router.replace('/collections')} style={{ alignSelf: 'stretch' }} />
        </Animated.View>
      ) : (
        <Rise index={1} style={{ gap: space.lg }}>
          <Field
            label="Gift code"
            value={input}
            onChangeText={setInput}
            placeholder="BOOP-XXXX-XXXX"
            autoCapitalize="characters"
            autoCorrect={false}
            style={{ fontFamily: fonts.bodyHeavy, letterSpacing: 2, fontSize: 18 }}
          />
          <Animated.View key={hint} entering={FadeIn.duration(200)}>
            <Text variant="small" color={parsed && !used ? colors.success : colors.inkMuted}>
              {hint}
            </Text>
          </Animated.View>
          <Button
            label="Redeem"
            disabled={!parsed || used}
            onPress={() => {
              if (!parsed) return;
              haptic.success();
              grantPro(gift?.proMonths ?? 12, { kind: 'gift', by: record?.from });
              redeemGift(parsed.code);
              setDone(true);
            }}
          />
        </Rise>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: space.md, alignItems: 'center',  },
});
