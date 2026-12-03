import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwirlBackground } from '@/components/SwirlBackground';
import { Button, Card, Logo, PressableScale, Rise, Text } from '@/components/ui';
import { ageLabel, daysUntil, issueKey, monthName, nextSendDate, prettyDate } from '@/lib/dates';
import { familyPrompt, promptsFor, type Prompt } from '@/lib/prompts';
import { type Moment, useStore } from '@/lib/store';
import { colors, palette, radii, shadow, space } from '@/theme/tokens';

const PROMPT_TINTS = [palette.pink, palette.blue, palette.yellow, palette.lilac, palette.peach];

export default function Home() {
  const insets = useSafeAreaInsets();
  const { children, moments, readers, sendDay, dismissedPrompts, dismissPrompt, parentName } = useStore();
  const now = new Date();
  const key = issueKey(now);
  const thisMonth = moments.filter((m) => m.issue === key);
  const photoCount = thisMonth.reduce((n, m) => n + m.photos.length, 0);
  const send = nextSendDate(sendDay, now);
  const days = daysUntil(send, now);
  const names = children.map((c) => c.name).join(' & ') || 'Your little one';

  const prompts = useMemo(() => {
    const all: Prompt[] = [...children.flatMap((c) => promptsFor(c, now)), familyPrompt(now)];
    const answered = new Set(thisMonth.map((m) => m.prompt));
    return all.filter((p) => !dismissedPrompts.includes(p.id) && !answered.has(p.text));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children, dismissedPrompts, thisMonth.length]);

  return (
    <View style={{ flex: 1 }}>
      <SwirlBackground intensity={0.55} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + space.md, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <Rise index={0} style={styles.topRow}>
            <Logo size={24} />
            <View style={styles.avatar}>
              <Text variant="bodyBold">{(parentName || '?').slice(0, 1).toUpperCase()}</Text>
            </View>
          </Rise>

          {/* Hero: this month's issue */}
          <Rise index={1}>
            <Card style={{ gap: space.lg }}>
              <View style={{ gap: 4 }}>
                <Text variant="caption" color={colors.accent}>
                  {monthName(now)} issue
                </Text>
                <Text variant="display">
                  {names}’s {monthName(now)}
                </Text>
                {children[0] ? (
                  <Text variant="body" color={colors.inkMuted}>
                    {children.map((c) => `${c.name}: ${ageLabel(new Date(c.dob), now)}`).join(' · ')}
                  </Text>
                ) : null}
              </View>

              <View style={styles.countdown}>
                <Text style={styles.bigNumber}>{days}</Text>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyBold">{days === 1 ? 'day' : 'days'} until it goes out</Text>
                  <Text variant="small" color={colors.inkMuted}>
                    {prettyDate(send)} · we’ll nudge you a few days before
                  </Text>
                </View>
              </View>

              <View style={styles.stats}>
                <Stat n={thisMonth.length} label={thisMonth.length === 1 ? 'moment' : 'moments'} />
                <Stat n={photoCount} label={photoCount === 1 ? 'photo' : 'photos'} />
                <Stat n={readers.length} label={readers.length === 1 ? 'reader' : 'readers'} />
              </View>

              <Button label="Preview this issue" kind="secondary" onPress={() => router.push('/preview')} />
            </Card>
          </Rise>

          {/* Prompts */}
          {prompts.length ? (
            <Rise index={2} style={{ gap: space.md }}>
              <Text variant="title">Something to write about</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: space.md, paddingRight: space.gutter }}
                style={{ marginHorizontal: -space.gutter, paddingLeft: space.gutter }}>
                {prompts.map((p, i) => (
                  <Animated.View key={p.id} exiting={FadeOut.duration(200)} layout={LinearTransition.springify()}>
                    <PressableScale
                      onPress={() => router.push({ pathname: '/compose', params: { prompt: p.text, child: p.childId ?? '' } })}
                      style={[styles.prompt, { backgroundColor: PROMPT_TINTS[i % PROMPT_TINTS.length] }]}>
                      <Text variant="title" style={{ fontSize: 19, lineHeight: 24 }}>
                        {p.text}
                      </Text>
                      <View style={styles.promptFooter}>
                        <Text variant="bodyBold" style={{ fontSize: 13 }}>
                          Answer →
                        </Text>
                        <PressableScale onPress={() => dismissPrompt(p.id)} accessibilityLabel="Skip this prompt">
                          <Text variant="small" color={colors.inkMuted}>
                            Skip
                          </Text>
                        </PressableScale>
                      </View>
                    </PressableScale>
                  </Animated.View>
                ))}
              </ScrollView>
            </Rise>
          ) : null}

          {/* Moments */}
          <Rise index={3} style={{ gap: space.md }}>
            <Text variant="title">So far this month</Text>
            {thisMonth.length === 0 ? (
              <Card style={{ alignItems: 'center', gap: space.sm }}>
                <Text style={{ fontSize: 36 }}>🫧</Text>
                <Text variant="bodyBold" align="center">
                  Nothing yet, and that’s fine.
                </Text>
                <Text variant="small" align="center" color={colors.inkMuted}>
                  Tap the pink button to add a photo or a line whenever something happens. We’ll do the rest.
                </Text>
              </Card>
            ) : (
              thisMonth.map((m) => <MomentCard key={m.id} moment={m} />)
            )}
          </Rise>
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="title">{n}</Text>
      <Text variant="small" color={colors.inkMuted}>
        {label}
      </Text>
    </View>
  );
}

function MomentCard({ moment }: { moment: Moment }) {
  const removeMoment = useStore((s) => s.removeMoment);
  const d = new Date(moment.createdAt);
  return (
    <Animated.View exiting={FadeOut.duration(200)} layout={LinearTransition.springify()}>
      <Card padded={false} style={{ overflow: 'hidden' }}>
        {moment.photos.length ? (
          <View style={styles.photoRow}>
            {moment.photos.slice(0, 3).map((uri, i) => (
              <Image key={uri + i} source={{ uri }} style={styles.photo} contentFit="cover" transition={250} />
            ))}
          </View>
        ) : null}
        <View style={{ padding: space.lg, gap: 6 }}>
          {moment.prompt ? (
            <Text variant="small" color={colors.accent} style={{ fontFamily: 'Fraunces_400Regular_Italic' }}>
              {moment.prompt}
            </Text>
          ) : null}
          {moment.text ? <Text variant="body">{moment.text}</Text> : null}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text variant="small" color={colors.inkFaint}>
              {prettyDate(d)}
              {moment.photos.length > 3 ? ` · +${moment.photos.length - 3} more photos` : ''}
            </Text>
            <PressableScale onPress={() => removeMoment(moment.id)} accessibilityLabel="Delete moment">
              <Text variant="small" color={colors.inkMuted}>
                Delete
              </Text>
            </PressableScale>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  inner: { paddingHorizontal: space.gutter, gap: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.lg,
    padding: space.lg,
  },
  bigNumber: { fontFamily: 'Fraunces_600SemiBold', fontSize: 48, lineHeight: 52, color: colors.accent },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  prompt: {
    width: 230,
    minHeight: 170,
    borderRadius: radii.lg,
    padding: space.lg,
    justifyContent: 'space-between',
    ...shadow,
  },
  promptFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg },
  photoRow: { flexDirection: 'row', height: 180, gap: 2 },
  photo: { flex: 1, height: '100%', backgroundColor: colors.surfaceSoft },
});
