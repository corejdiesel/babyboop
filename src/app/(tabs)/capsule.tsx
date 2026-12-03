import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { LifetimeSlider } from '@/components/LifetimeSlider';
import { PressableScale, Rise, Text } from '@/components/ui';
import { monthName, prettyDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

/**
 * Time capsule: every issue kept forever, sealed letters for their 18th, and
 * (Pro) the child's own email address that receives every issue so they can
 * take the account over one day.
 */
export default function Capsule() {
  const { children, moments, letters, plan, parentName, addLetter } = useStore();
  const child = children[0];
  const name = child?.name ?? 'your little one';
  const [draft, setDraft] = useState('');
  const openAt = child ? new Date(new Date(child.dob).setFullYear(new Date(child.dob).getFullYear() + 18)) : new Date();
  const issues = [...new Set(moments.map((m) => m.issue))].sort().reverse();
  const handle = `${(child?.name ?? 'ava').toLowerCase()}@babyboop.me`;

  return (
    <AppScreen kicker="Time capsule" title={`For ${name},`} italic="one day.">
      {child ? (
        <Rise index={1} style={{ gap: space.md }}>
          <Text variant="title">{name}’s lifetime</Text>
          <LifetimeSlider child={child} />
        </Rise>
      ) : null}

      <Rise index={1} style={styles.address}>
        <Text variant="caption" color={colors.inkMuted}>
          {name}’s own inbox
        </Text>
        <Text style={styles.handle}>{handle}</Text>
        <Text variant="small" color={colors.inkMuted}>
          Every issue, letter and photo lands here too. When {name} is old enough, hand them the keys to their whole childhood.
        </Text>
        {plan === 'pro' ? (
          <View style={styles.badge}>
            <Text variant="bodyBold" style={{ fontSize: 12 }} color={colors.success}>
              Reserved for {name}
            </Text>
          </View>
        ) : (
          <PressableScale onPress={() => router.push('/premium')} style={styles.reserve}>
            <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 14 }}>
              Included with Pro
            </Text>
          </PressableScale>
        )}
      </Rise>

      <Rise index={2} style={{ gap: space.md }}>
        <Text variant="title">Sealed letters</Text>
        <View style={styles.letterBox}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={`Write something for ${name} to open at 18…`}
            placeholderTextColor={colors.inkFaint}
            multiline
            style={styles.input}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="small" color={colors.inkMuted}>
              Opens {prettyDate(openAt)}
            </Text>
            <PressableScale
              disabled={!draft.trim()}
              onPress={() => {
                addLetter({ text: draft.trim(), from: parentName || 'Mum', openAt: openAt.toISOString() });
                setDraft('');
              }}
              style={[styles.seal, !draft.trim() && { opacity: 0.35 }]}>
              <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 13 }}>
                Seal it
              </Text>
            </PressableScale>
          </View>
        </View>
        {letters.map((l) => (
          <Animated.View key={l.id} entering={FadeInDown.duration(280)} style={styles.envelope}>
            <Text style={{ fontSize: 24 }}>💌</Text>
            <View style={{ flex: 1 }}>
              <Text variant="bodyBold">From {l.from}</Text>
              <Text variant="small" color={colors.inkMuted}>
                Sealed {prettyDate(new Date(l.createdAt))} · opens {new Date(l.openAt).getFullYear()}
              </Text>
            </View>
            <Text variant="small" color={colors.inkFaint}>
              🔒
            </Text>
          </Animated.View>
        ))}
      </Rise>

      <Rise index={3} style={{ gap: space.md }}>
        <Text variant="title">Every issue, kept</Text>
        {issues.map((k) => {
          const ms = moments.filter((m) => m.issue === k);
          const d = new Date(`${k}-02`);
          return (
            <View key={k} style={styles.issueRow}>
              <View style={styles.month}>
                <Text variant="bodyBold" style={{ fontSize: 12 }} color={colors.accent}>
                  {monthName(d).slice(0, 3).toUpperCase()}
                </Text>
                <Text variant="small" color={colors.inkMuted}>
                  {d.getFullYear()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="bodyBold">{monthName(d)} issue</Text>
                <Text variant="small" color={colors.inkMuted}>
                  {ms.length} moments · {ms.reduce((n, m) => n + m.photos.length, 0)} photos ·{' '}
                  {ms.reduce((n, m) => n + (m.audio?.length ?? 0), 0)} sounds
                </Text>
              </View>
            </View>
          );
        })}
        <PressableScale onPress={() => router.push('/premium')} style={styles.book}>
          <Text style={{ fontSize: 22 }}>📖</Text>
          <View style={{ flex: 1 }}>
            <Text variant="bodyBold">Turn the year into a book</Text>
            <Text variant="small" color={colors.inkMuted}>
              Printed and posted to Grandma, or anyone in your circle.
            </Text>
          </View>
          <Text color={colors.inkFaint}>›</Text>
        </PressableScale>
      </Rise>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  address: { backgroundColor: colors.surfaceTint, borderRadius: radii.xl, padding: space.xl, gap: space.sm },
  handle: { fontFamily: fonts.display, fontSize: 24, color: colors.ink, letterSpacing: -0.4 },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.successSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6, marginTop: 4 },
  reserve: { alignSelf: 'flex-start', backgroundColor: colors.ink, borderRadius: radii.pill, paddingHorizontal: 18, height: 42, justifyContent: 'center', marginTop: 4 },
  letterBox: { borderWidth: 1, borderColor: colors.hairline, borderRadius: radii.lg, padding: space.lg, gap: space.md },
  input: { minHeight: 70, fontFamily: fonts.displayLight, fontSize: 17, lineHeight: 24, color: colors.ink, textAlignVertical: 'top', outlineStyle: 'none' } as object,
  seal: { backgroundColor: colors.accent, borderRadius: radii.pill, paddingHorizontal: 16, height: 36, justifyContent: 'center' },
  envelope: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.surfaceSoft },
  issueRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.hairline },
  month: { width: 52, height: 52, borderRadius: radii.md, backgroundColor: colors.surfaceTint, alignItems: 'center', justifyContent: 'center' },
  book: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.hairline },
});
