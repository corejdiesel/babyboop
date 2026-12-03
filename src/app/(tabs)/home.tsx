import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { HomeNudges } from '@/components/HomeNudges';
import { MomentCard } from '@/components/MomentCard';
import { QuestionDeck } from '@/components/QuestionDeck';
import { PressableScale, Rise, Text } from '@/components/ui';
import { ageLabel, daysUntil, issueKey, monthName, nextSendDate, prettyDate } from '@/lib/dates';
import { deckFor, familyPrompt, type Prompt } from '@/lib/prompts';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

export default function Home() {
  const { children, moments, readers, sendDay, dismissedPrompts } = useStore();
  const now = new Date();
  const key = issueKey(now);
  const month = monthName(now);
  const thisMonth = moments.filter((m) => m.issue === key);
  const photoCount = thisMonth.reduce((n, m) => n + m.photos.length, 0);
  const clipCount = thisMonth.reduce((n, m) => n + (m.audio?.length ?? 0), 0);
  const send = nextSendDate(sendDay, now);
  const days = daysUntil(send, now);
  const names = children.map((c) => c.name).join(' & ') || 'Your little one';
  const verified = readers.filter((r) => r.status === 'verified').length;

  const prompts = useMemo(() => {
    const all: Prompt[] = [...children.flatMap((c) => deckFor(c, now)), familyPrompt(now)];
    const answered = new Set(thisMonth.map((m) => m.prompt));
    return all.filter((p) => !dismissedPrompts.includes(p.id) && !answered.has(p.text));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children, dismissedPrompts, thisMonth.length]);

  return (
    <AppScreen kicker={`${month} issue`} title={`${names}’s`} italic={month}>
      <Rise index={1}>
        <View style={styles.issue}>
          <LinearGradient colors={[colors.pinkDeep, colors.pink, colors.pinkSoft]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md }}>
            <Text style={styles.big}>{days}</Text>
            <View style={{ flex: 1, paddingBottom: 6 }}>
              <Text variant="bodyBold">{days === 1 ? 'day' : 'days'} until it sends</Text>
              <Text variant="small" color={colors.ink} style={{ opacity: 0.7 }}>
                {prettyDate(send)} · to {verified || readers.length} {readers.length === 1 ? 'person' : 'people'}
              </Text>
            </View>
            <PressableScale onPress={() => router.push('/preview')} style={styles.previewBtn}>
              <Text variant="bodyBold" style={{ fontSize: 14 }}>
                Preview
              </Text>
            </PressableScale>
          </View>
          <View style={styles.progress}>
            <View style={[styles.progressFill, { width: `${Math.min(100, thisMonth.length * 14)}%` }]} />
          </View>
          <Text variant="small" color={colors.ink} style={{ opacity: 0.7 }}>
            {thisMonth.length} moments · {photoCount} photos · {clipCount} sounds
            {children[0] ? ` · ${children.map((c) => `${c.name} is ${ageLabel(new Date(c.dob), now).toLowerCase()}`).join(', ')}` : ''}
          </Text>
        </View>
      </Rise>

      <Rise index={2}>
        <HomeNudges />
      </Rise>

      <Rise index={2}>
        <QuestionDeck prompts={prompts} month={month} />
      </Rise>

      <Rise index={3} style={{ gap: space.md }}>
        <Text variant="title">So far this month</Text>
        {thisMonth.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="bodyBold" align="center">
              Nothing yet, and that’s fine.
            </Text>
            <Text variant="small" align="center" color={colors.inkMuted}>
              Answer a question above, or tap + whenever something happens.
            </Text>
          </View>
        ) : (
          thisMonth.map((m) => <MomentCard key={m.id} moment={m} />)
        )}
      </Rise>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  issue: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: space.xl,
    gap: space.md,
  },
  big: { fontFamily: fonts.displayLight, fontSize: 64, lineHeight: 64, color: colors.ink, letterSpacing: -2.5 },
  previewBtn: { height: 40, paddingHorizontal: 16, borderRadius: radii.pill, backgroundColor: colors.surfaceGlass, justifyContent: 'center' },
  progress: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.ink, borderRadius: 3 },
  empty: { padding: space.xl, gap: space.sm, borderRadius: radii.lg, backgroundColor: colors.surfaceSoft },
});
