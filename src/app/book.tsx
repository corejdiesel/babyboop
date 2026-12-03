import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Checkout } from '@/components/Checkout';
import { PhotoTile } from '@/components/Media';
import { Button, Chip, haptic, PressableScale, Rise, Text } from '@/components/ui';
import { monthName } from '@/lib/dates';
import { PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

/**
 * Year book builder (preview): every issue laid out as a hardback, one spread
 * a month. Pick the cover, flick through, order. Physical goods, so Stripe is
 * fine in the app. TODO(real): render print-ready PDF server-side (pages are
 * decrypted on the parent's device and uploaded to the printer only).
 */
export default function Book() {
  const { children, moments, plan } = useStore();
  const { width } = useWindowDimensions();
  const [childId, setChildId] = useState(children[0]?.id ?? '');
  const child = children.find((c) => c.id === childId);
  const mine = moments.filter((m) => m.childIds.includes(childId));
  const months = [...new Set(mine.map((m) => m.issue))].sort();
  const allPhotos = mine.flatMap((m) => m.photos);
  const [cover, setCover] = useState(0);
  const [step, setStep] = useState<'build' | 'pay' | 'done'>('build');
  const page = Math.min(width - 48, 360);
  const price = plan === 'pro' ? PRICING.yearBook.proPrice : PRICING.yearBook.hardback;

  return (
    <AppScreen back tabs={false} kicker="Year book" title={`${child?.name ?? 'Their'}’s`} italic="first year." right={<View />}>
      {children.length > 1 ? (
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {children.map((c) => (
            <Chip key={c.id} label={c.name} selected={c.id === childId} onPress={() => setChildId(c.id)} />
          ))}
        </View>
      ) : null}

      {step === 'build' ? (
        <>
          <Rise index={1}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} snapToInterval={page + space.md} decelerationRate="fast" contentContainerStyle={{ gap: space.md }}>
              <View style={[styles.page, styles.cover, { width: page }]}>
                {allPhotos[cover] ? <PhotoTile uri={allPhotos[cover]} radius={radii.md} style={{ width: '100%', aspectRatio: 1 }} /> : null}
                <Text style={styles.coverTitle}>{child?.name}</Text>
                <Text variant="small" color={colors.inkMuted}>
                  {months[0] ? `${monthName(new Date(`${months[0]}-02`))} ${months[0].slice(0, 4)}` : ''} – {months.at(-1) ? `${monthName(new Date(`${months.at(-1)}-02`))} ${months.at(-1)!.slice(0, 4)}` : ''}
                </Text>
              </View>
              {months.map((k) => {
                const ms = mine.filter((m) => m.issue === k);
                const photos = ms.flatMap((m) => m.photos).slice(0, 4);
                const words = ms.map((m) => m.text).filter(Boolean).slice(0, 2);
                return (
                  <View key={k} style={[styles.page, { width: page }]}>
                    <Text style={styles.month}>{monthName(new Date(`${k}-02`))}</Text>
                    <View style={styles.grid}>
                      {photos.map((u, i) => (
                        <PhotoTile key={u + i} uri={u} radius={6} style={photos.length === 1 ? { width: '100%', aspectRatio: 1.3 } : { flexBasis: '48%', flexGrow: 1, aspectRatio: 1 }} />
                      ))}
                    </View>
                    {words.map((w) => (
                      <Text key={w} style={styles.words} numberOfLines={4}>
                        {w}
                      </Text>
                    ))}
                  </View>
                );
              })}
            </ScrollView>
          </Rise>
          <Text variant="small" color={colors.inkMuted}>
            Swipe through {months.length + 1} pages. Tap a photo below to make it the cover.
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {allPhotos.map((u, i) => (
              <PressableScale
                key={u + i}
                onPress={() => {
                  haptic.tap();
                  setCover(i);
                }}
                accessibilityLabel={`Use photo ${i + 1} as the cover`}
                style={[styles.thumb, i === cover && styles.thumbOn]}>
                <PhotoTile uri={u} radius={8} style={StyleSheet.absoluteFill} />
              </PressableScale>
            ))}
          </ScrollView>
          <View style={styles.order}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyBold">Hardback, 21 × 21 cm</Text>
              <Text variant="small" color={colors.inkMuted}>
                {price}
                {plan === 'pro' ? ` (20% off with Pro, usually ${PRICING.yearBook.hardback})` : ''} · free UK delivery
              </Text>
            </View>
            <Button small label="Order" onPress={() => setStep('pay')} />
          </View>
        </>
      ) : null}

      {step === 'pay' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Checkout amount={price} label={`${child?.name}’s year book, hardback`} onPaid={() => setStep('done')} />
        </Animated.View>
      ) : null}

      {step === 'done' ? (
        <Animated.View entering={FadeIn.duration(400)} style={{ gap: space.md }}>
          <Text variant="body">Ordered. We’ll send a proof to check first, then it’s printed and posted within 7 working days.</Text>
          <Button kind="secondary" label="Back to the book" onPress={() => setStep('build')} />
        </Animated.View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  page: { aspectRatio: 0.78, backgroundColor: '#FFFDF8', borderRadius: 6, padding: space.lg, gap: space.sm, borderWidth: 1, borderColor: colors.hairline, overflow: 'hidden' },
  cover: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceTint },
  coverTitle: { fontFamily: fonts.displayItalic, fontSize: 34, color: colors.ink, marginTop: space.sm },
  month: { fontFamily: fonts.display, fontSize: 22, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  words: { fontFamily: fonts.displayLight, fontSize: 14, lineHeight: 20, color: colors.ink },
  thumb: { width: 56, height: 56, borderRadius: 10, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  thumbOn: { borderColor: colors.ink },
  order: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg },
});
