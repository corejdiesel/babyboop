import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Rise, Text } from '@/components/ui';
import { COSTS, monthlyCost } from '@/lib/costs';
import { PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

const gbp = (n: number) => `£${n < 1 ? n.toFixed(3) : n.toFixed(2)}`;

/**
 * Internal ops page (staff only once auth exists). Storage and send costs per
 * family, and what that means at scale. TODO(real): read from the backend.
 */
export default function Ops() {
  const { moments, readers } = useStore();
  const photos = moments.reduce((n, m) => n + m.photos.length, 0);
  const videoSeconds = moments.reduce((n, m) => n + (m.videos ?? []).reduce((a, v) => a + v.seconds, 0), 0);
  const audioSeconds = moments.reduce((n, m) => n + (m.audio ?? []).reduce((a, v) => a + v.seconds, 0), 0);
  const smsReaders = readers.filter((r) => r.delivery === 'sms').length;
  const fam = monthlyCost({ photos, videoSeconds, audioSeconds, readers: readers.length, smsReaders });
  // A heavy Pro family after 3 years: 60 photos and 3 minutes of video a month.
  const heavy = monthlyCost({ photos: 60 * 36, videoSeconds: 180 * 36, audioSeconds: 60 * 36, readers: 8, smsReaders: 2 });
  const scale = [1_000, 10_000, 100_000];

  return (
    <AppScreen back tabs={false} kicker="Internal" title="Ops" italic="and costs" right={<View />}>
      <Rise index={1} style={styles.box}>
        <Text variant="bodyBold">This family</Text>
        <Line k="Stored" v={`${photos} photos · ${videoSeconds}s video · ${audioSeconds}s audio (${(fam.gb * 1024).toFixed(0)} MB)`} />
        <Line k="Storage a month" v={gbp(fam.storage)} />
        <Line k="Emails + texts per issue" v={`${gbp(fam.email)} + ${gbp(fam.sms)}`} />
        <Line k="Total a month" v={gbp(fam.total)} strong />
      </Rise>
      <Rise index={2} style={styles.box}>
        <Text variant="bodyBold">Heavy Pro family, year 3</Text>
        <Line k="Stored" v={`${heavy.gb.toFixed(1)} GB`} />
        <Line k="Cost a month" v={gbp(heavy.total)} strong />
        <Line k="Pro revenue a month" v={`${PRICING.pro.monthly} (or ${PRICING.pro.yearly}/yr)`} />
      </Rise>
      <Rise index={3} style={styles.box}>
        <Text variant="bodyBold">Storage line at scale (heavy families)</Text>
        {scale.map((n) => (
          <Line key={n} k={`${n.toLocaleString('en-GB')} families`} v={`${gbp(heavy.storage * n)} storage · ${gbp(heavy.total * n)} all in, a month`} />
        ))}
      </Rise>
      <Text variant="small" color={colors.inkFaint}>
        Assumes R2 at ${COSTS.storagePerGbMonthUsd}/GB-month and free egress, {COSTS.avgPhotoMb} MB a photo after resizing, ${COSTS.emailPer1000Usd} per 1,000 emails, £{COSTS.smsPerMessageGbp} a text. Edit src/lib/costs.ts.
      </Text>
    </AppScreen>
  );
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
      <Text variant="small" color={colors.inkMuted}>
        {k}
      </Text>
      <Text variant={strong ? 'bodyBold' : 'small'} style={{ flexShrink: 1, textAlign: 'right' }}>
        {v}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg, gap: space.sm },
});
