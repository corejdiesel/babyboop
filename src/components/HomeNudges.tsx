import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PhotoTile } from './Media';
import { ThreadIcon } from './Thread';
import { PressableScale, Text } from './ui';
import { isLockedMonth } from '@/lib/access';
import { ageInMonths, issueKey, monthName } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

type Nudge = { key: string; title: string; body: string; to: string; photo?: string; locked?: boolean };

/**
 * Gentle, dismiss-free prompts on the home screen, at most two at a time:
 * on this day (a Pro nudge when that month is locked on Lite), someone hasn't
 * opened last month's issue, and the year-book reminder in months 11 and 12.
 */
export function HomeNudges() {
  const { children, moments, readers, plan, notify } = useStore();
  const now = new Date();
  const out: Nudge[] = [];

  if (notify.onThisDay) {
    const past = moments
      .filter((m) => m.issue !== issueKey(now) && m.photos.length && Math.abs(new Date(m.createdAt).getDate() - now.getDate()) <= 2)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (past) {
      const d = new Date(past.createdAt);
      const locked = isLockedMonth(plan, past.issue, now);
      out.push({
        key: 'otd',
        title: `On this day in ${monthName(d)}`,
        body: locked ? 'This month is kept safe. Pro opens every photo from every month.' : past.text || past.prompt || 'A little look back.',
        to: locked ? '/premium' : '/collections',
        photo: past.photos[0],
        locked,
      });
    }
  }

  const last = issueKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const missed = readers.filter((r) => r.status === 'verified' && r.delivery !== 'post' && !r.opens?.[last]);
  if (missed.length)
    out.push({
      key: 'missed',
      title: `${missed[0].name.split(' ').slice(-1)[0]} hasn’t seen ${monthName(new Date(`${last}-02`))} yet`,
      body: 'Send a little nudge on WhatsApp, or we’ll resend it with a fresh subject.',
      to: `/reader/${missed[0].id}`,
    });

  const yearly = children.find((c) => [11, 12].includes(ageInMonths(new Date(c.dob), now)));
  if (yearly)
    out.push({ key: 'book', title: `${yearly.name}’s first year, as a book`, body: 'Twelve issues, laid out as a hardback. Have a look.', to: '/book' });

  if (!out.length) return null;
  return (
    <View style={{ gap: space.sm }}>
      {out.slice(0, 2).map((n) => (
        <PressableScale key={n.key} onPress={() => router.push(n.to as never)} style={styles.card} scaleTo={0.99} accessibilityRole="link">
          {n.photo ? (
            <View style={styles.thumb}>
              <PhotoTile uri={n.photo} blurred={n.locked} radius={10} style={StyleSheet.absoluteFill} />
              {n.locked ? (
                <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                  <ThreadIcon name="lock" size={16} color={colors.ink} draw={false} />
                </View>
              ) : null}
            </View>
          ) : null}
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyBold">{n.title}</Text>
            <Text variant="small" color={colors.inkMuted} numberOfLines={2}>
              {n.body}
            </Text>
          </View>
          <Text color={colors.inkFaint}>›</Text>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radii.lg, backgroundColor: colors.surfaceSoft },
  thumb: { width: 52, height: 52, borderRadius: 10, overflow: 'hidden' },
});
