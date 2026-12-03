import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AudioChip, PhotoTile, VideoTile } from './Media';
import { Orbs } from './Orbs';
import { Ribbons } from './Ribbons';
import { haptic, Logo, PressableScale, Text } from './ui';
import { ageLabel, issueKey, monthName } from '@/lib/dates';
import { type Moment, useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const EMOJI = ['❤️', '🥹', '😂', '👏'];

/**
 * The monthly issue, rendered three ways:
 *  - "email": what lands in the inbox. Photos are tiny blurred previews made on
 *    the parent's phone, sounds are locked, one tap to sign in and see it all.
 *  - "reader": the full issue on a verified device, with reactions and comments.
 *  - "parent": the parent's own preview of the reader version.
 */
export function IssueView({ mode, as = 'Grandma Sue' }: { mode: 'email' | 'reader' | 'parent'; as?: string }) {
  const { children, moments, parentName } = useStore();
  const now = new Date();
  const items = moments.filter((m) => m.issue === issueKey(now)).slice().reverse();
  const names = children.map((c) => c.name).join(' & ') || 'Your little one';
  const locked = mode === 'email';

  return (
    <View style={styles.paper}>
      <View style={styles.masthead}>
        <Orbs variant="calm" opacity={0.7} />
        <Ribbons compact opacity={0.6} />
        <Logo size={18} />
        <Text variant="caption" color={colors.inkMuted} style={{ marginTop: space.xl }}>
          The {monthName(now)} issue
        </Text>
        <Text style={styles.title}>
          {names}’s <Text style={[styles.title, { fontFamily: fonts.displayItalic }]}>{monthName(now)}</Text>
        </Text>
        {children[0] ? (
          <Text variant="small" color={colors.inkMuted}>
            {children.map((c) => `${c.name}, ${ageLabel(new Date(c.dob), now).toLowerCase()}`).join(' · ')} · from {parentName || 'us'}
          </Text>
        ) : null}
      </View>

      <View style={{ padding: space.xl, gap: space.xxl }}>
        {items.length === 0 ? (
          <Text variant="body" color={colors.inkMuted} align="center">
            Moments appear here as you add them.
          </Text>
        ) : (
          items.map((m) => <Entry key={m.id} m={m} locked={locked} interactive={mode === 'reader'} as={as} />)
        )}

        {locked ? (
          <View style={styles.cta}>
            <Text variant="bodyBold" align="center">
              🔒 Photos and sounds are encrypted on Baby Boop
            </Text>
            <Text variant="small" color={colors.inkMuted} align="center">
              Tap to view. You’ll confirm your phone once, then it just opens.
            </Text>
            <View style={styles.ctaBtn}>
              <Text variant="bodyBold" color={colors.onInk}>
                See {names}’s photos
              </Text>
            </View>
          </View>
        ) : null}

        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: fonts.displayLight, fontSize: 16, color: colors.inkMuted }}>With love from {parentName || 'us'}</Text>
          <Text variant="caption" color={colors.inkFaint} style={{ fontSize: 10 }}>
            Made with Baby Boop
          </Text>
        </View>
      </View>
    </View>
  );
}

function Entry({ m, locked, interactive, as }: { m: Moment; locked: boolean; interactive: boolean; as: string }) {
  const react = useStore((s) => s.react);
  const comment = useStore((s) => s.comment);
  const [draft, setDraft] = useState('');
  const sounds = m.audio ?? [];

  return (
    <View style={{ gap: space.md }}>
      {m.prompt ? <Text style={styles.prompt}>{m.prompt}</Text> : null}
      {m.choice ? (
        <View style={styles.choice}>
          <Text variant="bodyBold" style={{ fontSize: 14 }}>
            {m.choice}
          </Text>
        </View>
      ) : null}
      {m.text ? <Text style={styles.body}>{m.text}</Text> : null}
      {m.photos.length ? (
        <View style={styles.tiles}>
          {m.photos.slice(0, 4).map((u, i) => (
            <PhotoTile
              key={u + i}
              uri={u}
              blurred={locked}
              radius={radii.md}
              style={m.photos.length === 1 ? { width: '100%', height: 240 } : { flexBasis: '48.5%', flexGrow: 1, aspectRatio: 1 }}
            />
          ))}
        </View>
      ) : null}
      {m.videos?.map((v) => <VideoTile key={v.id} clip={v} blurred={locked} style={{ height: 240 }} />)}
      {sounds.length
        ? locked
          ? (
              <View style={styles.lockedSound}>
                <Text variant="bodyBold" style={{ fontSize: 14 }}>
                  🎵 {sounds.length === 1 ? `A ${sounds[0].kind === 'voice' ? 'voice note' : 'sound'}` : `${sounds.length} sounds`} to listen to
                </Text>
                <Text variant="small" color={colors.inkMuted}>
                  Encrypted, tap to listen
                </Text>
              </View>
            )
          : sounds.map((a) => <AudioChip key={a.id} clip={a} />)
        : null}

      {!locked ? (
        <View style={{ gap: space.sm }}>
          <View style={styles.reactRow}>
            {EMOJI.map((e) => {
              const who = m.reactions?.[e] ?? [];
              const mine = who.includes(as);
              return (
                <PressableScale
                  key={e}
                  disabled={!interactive}
                  onPress={() => {
                    haptic.boop();
                    react(m.id, e, as);
                  }}
                  style={[styles.react, mine && styles.reactOn]}>
                  <Text style={{ fontSize: 15 }}>{e}</Text>
                  {who.length ? (
                    <Animated.View key={who.length} entering={ZoomIn.duration(200)}>
                      <Text variant="bodyBold" style={{ fontSize: 12 }}>
                        {who.length}
                      </Text>
                    </Animated.View>
                  ) : null}
                </PressableScale>
              );
            })}
          </View>
          {(m.comments ?? []).map((c) => (
            <Animated.View key={c.id} entering={FadeInDown.duration(240)} style={styles.comment}>
              <Text variant="small">
                <Text variant="small" style={{ fontFamily: fonts.bodyBold }}>
                  {c.by}{' '}
                </Text>
                {c.text}
              </Text>
            </Animated.View>
          ))}
          {interactive ? (
            <View style={styles.commentBox}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Say something lovely…"
                placeholderTextColor={colors.inkFaint}
                style={styles.commentInput}
                onSubmitEditing={() => {
                  if (!draft.trim()) return;
                  comment(m.id, as, draft.trim());
                  setDraft('');
                }}
              />
              {draft.trim() ? (
                <Animated.View entering={FadeIn}>
                  <PressableScale
                    onPress={() => {
                      comment(m.id, as, draft.trim());
                      setDraft('');
                    }}>
                    <Text variant="bodyBold" color={colors.accent}>
                      Send
                    </Text>
                  </PressableScale>
                </Animated.View>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: colors.surface, borderRadius: radii.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.hairline },
  masthead: { padding: space.xl, paddingTop: space.xl, gap: 4, overflow: 'hidden', minHeight: 170 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 35, letterSpacing: -0.6, color: colors.ink },
  prompt: { fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 25, color: colors.accent },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.ink },
  choice: { alignSelf: 'flex-start', backgroundColor: colors.surfaceSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  lockedSound: { backgroundColor: colors.blue, borderRadius: radii.md, padding: space.md, gap: 2 },
  reactRow: { flexDirection: 'row', gap: space.sm },
  react: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, height: 32, borderRadius: radii.pill, backgroundColor: colors.surfaceSoft },
  reactOn: { backgroundColor: colors.accentSoft },
  comment: { backgroundColor: colors.surfaceSoft, borderRadius: radii.md, paddingHorizontal: space.md, paddingVertical: space.sm, alignSelf: 'flex-start', maxWidth: '92%' },
  commentBox: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1, borderColor: colors.hairline, borderRadius: radii.pill, paddingHorizontal: space.md, height: 40 },
  commentInput: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.ink, outlineStyle: 'none' } as object,
  cta: { backgroundColor: colors.surfaceTint, borderRadius: radii.lg, padding: space.xl, gap: space.sm, alignItems: 'center' },
  ctaBtn: { marginTop: space.sm, backgroundColor: colors.accent, borderRadius: radii.pill, paddingHorizontal: 22, height: 46, justifyContent: 'center' },
});
