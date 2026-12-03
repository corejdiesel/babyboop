import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { PressableScale, Rise, Text } from '@/components/ui';
import { issueKey, monthName } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/** Who opened which issue. Tap a person to resend or nudge them. */
export default function Engagement() {
  const readers = useStore((s) => s.readers).filter((r) => r.status === 'verified');
  const now = new Date();
  const months = Array.from({ length: 5 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 1 - i, 1));
  const last = issueKey(months[0]);
  const online = readers.filter((r) => r.delivery !== 'post');
  const seen = online.filter((r) => r.opens?.[last]).length;
  const missing = online.filter((r) => !r.opens?.[last]);

  return (
    <AppScreen back tabs={false} kicker="Your circle" title="Who’s" italic="seen it." right={<View />}>
      <Rise index={1} style={styles.hero}>
        <Text style={styles.big}>
          {seen}/{online.length}
        </Text>
        <Text variant="body">opened {monthName(months[0])}’s issue</Text>
        {missing.length ? (
          <Text variant="small" color={colors.inkMuted}>
            {missing.map((r) => r.name.split(' ')[0]).join(', ')} {missing.length === 1 ? 'hasn’t' : 'haven’t'} seen it yet. We resend it with a fresh subject after 3 days.
          </Text>
        ) : null}
      </Rise>
      <Rise index={2}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ gap: 4 }}>
            <View style={styles.row}>
              <View style={styles.name} />
              {months.map((m) => (
                <Text key={issueKey(m)} variant="caption" color={colors.inkMuted} style={styles.cell}>
                  {monthName(m).slice(0, 3)}
                </Text>
              ))}
            </View>
            {readers.map((r) => (
              <PressableScale key={r.id} onPress={() => router.push({ pathname: '/reader/[id]', params: { id: r.id } })} style={styles.row} scaleTo={0.99}>
                <Text variant="bodyBold" numberOfLines={1} style={styles.name}>
                  {r.name}
                </Text>
                {months.map((m) => {
                  const o = r.delivery === 'post' ? 'post' : r.opens?.[issueKey(m)];
                  return (
                    <View key={issueKey(m)} style={[styles.cell, styles.dot, o === 'post' ? styles.post : o ? styles.on : null]} accessibilityLabel={`${r.name}, ${monthName(m)}: ${o === 'post' ? 'posted' : o ? 'opened' : 'not opened'}`}>
                      <Text variant="small" color={o ? colors.ink : colors.inkFaint}>
                        {o === 'post' ? '✉︎' : o ? '✓' : '·'}
                      </Text>
                    </View>
                  );
                })}
              </PressableScale>
            ))}
          </View>
        </ScrollView>
      </Rise>
      <Text variant="small" color={colors.inkFaint}>
        ✓ opened · ✉︎ printed and posted · TODO(real): opens come from the reader view and email pixel-free click tracking.
      </Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.surfaceTint, borderRadius: radii.xl, padding: space.xl, gap: 4 },
  big: { fontFamily: 'HankenGrotesk_300Light', fontSize: 44, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { width: 120 },
  cell: { width: 44, textAlign: 'center' },
  dot: { height: 36, borderRadius: radii.sm, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.successSoft },
  post: { backgroundColor: '#F8F6D2' },
});
