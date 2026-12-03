import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { type ScrollViewInstance, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { AudioChip, PhotoTile, Recorder, VideoTile } from './Media';
import { type IconName, ThreadIcon } from './Thread';
import { haptic, PressableScale, Text } from './ui';
import { followUps, type HelperEngine, helperRuntime, runHelper } from '@/lib/helper';
import { photoLimit } from '@/lib/pricing';
import type { Prompt } from '@/lib/prompts';
import { type AudioClip, useStore, type VideoClip } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const TINTS = ['#FBE3F2', '#E6F2FC', '#F8F6D2', '#EFEBE5'];

const TAG: Record<string, string> = {
  choice: 'Quick tap',
  sound: 'Record a sound',
  photo: 'Photo prompt',
  voice: 'Voice note',
  written: 'A little story',
};

/**
 * Swipe between questions; answer right under the question, no tapping in.
 * Answers can be any mix of a tap (multiple choice), text, photos, a voice
 * note (transcribed on the phone) or a recorded sound (kept as audio).
 */
export function QuestionDeck({ prompts, month }: { prompts: Prompt[]; month: string }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const ref = useRef<ScrollViewInstance>(null);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(prompts.length - 1, i));
    ref.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  const saved = () => {
    setToast(`Added to ${month} ✓`);
    setTimeout(() => setToast(null), 1800);
  };

  if (!prompts.length) {
    return (
      <View style={[styles.card, { backgroundColor: TINTS[0], alignItems: 'center', gap: space.sm }]}>
        <Text style={{ fontSize: 30 }}>🌙</Text>
        <Text variant="bodyBold">You’ve answered everything this month.</Text>
        <Text variant="small" color={colors.inkMuted}>
          New questions arrive on the 1st.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: space.md }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={styles.head}>
        <Text variant="title">Questions for you</Text>
        <PressableScale onPress={() => router.push('/questions')}>
          <Text variant="bodyBold" color={colors.accent} style={{ fontSize: 14 }}>
            Browse all
          </Text>
        </PressableScale>
      </View>
      {width > 0 ? (
        <ScrollView
          ref={ref}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          scrollEventThrottle={64}
          style={{ marginHorizontal: -4 }}>
          {prompts.map((p, i) => (
            <View key={p.id} style={{ width, paddingHorizontal: 4 }}>
              <AnswerCard prompt={p} tint={TINTS[i % TINTS.length]} onSaved={saved} onSkip={() => go(i + 1)} />
            </View>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.dotsRow}>
        <PressableScale onPress={() => go(index - 1)} style={styles.arrow} accessibilityLabel="Previous question">
          <Text color={index === 0 ? colors.inkFaint : colors.ink}>‹</Text>
        </PressableScale>
        <View style={styles.dots}>
          {prompts.slice(0, 9).map((p, i) => (
            <Animated.View key={p.id} layout={LinearTransition} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
        <PressableScale onPress={() => go(index + 1)} style={styles.arrow} accessibilityLabel="Next question">
          <Text color={index >= prompts.length - 1 ? colors.inkFaint : colors.ink}>›</Text>
        </PressableScale>
      </View>
      {toast ? (
        <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOut.duration(220)} style={styles.toast}>
          <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 14 }}>
            {toast}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function AnswerCard({
  prompt,
  tint = TINTS[0],
  onSaved,
  onSkip,
  flat = false,
}: {
  prompt: Prompt;
  tint?: string;
  onSaved?: () => void;
  onSkip?: () => void;
  flat?: boolean;
}) {
  const addMoment = useStore((s) => s.addMoment);
  const children = useStore((s) => s.children);
  const aiHelper = useStore((s) => s.aiHelper);
  const plan = useStore((s) => s.plan);
  const [videos, setVideos] = useState<VideoClip[]>([]);
  const [text, setText] = useState('');
  const [choice, setChoice] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [audio, setAudio] = useState<AudioClip[]>([]);
  const [recording, setRecording] = useState<'voice' | 'sound' | null>(null);
  const [tidied, setTidied] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const [engine, setEngine] = useState<HelperEngine | null>(null);

  const kind = prompt.choices ? 'choice' : (prompt.invite ?? 'written');
  const has = !!text.trim() || !!choice || photos.length > 0 || audio.length > 0 || videos.length > 0;
  const transcript = audio.find((a) => a.kind === 'voice' && a.transcript)?.transcript;
  const runtime = helperRuntime();

  const save = (overrideChoice?: string) => {
    haptic.success();
    addMoment({
      childIds: prompt.childId ? [prompt.childId] : children.map((c) => c.id),
      text: text.trim(),
      prompt: prompt.text,
      choice: overrideChoice ?? choice ?? undefined,
      photos,
      audio,
      videos,
    });
    onSaved?.();
  };

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.85 });
    if (!res.canceled) setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, photoLimit(plan)));
  };

  const pickVideo = async () => {
    if (plan !== 'pro') {
      router.push('/premium');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], videoMaxDuration: 60, quality: 0.8 });
    if (!res.canceled)
      setVideos((v) => [...v, ...res.assets.map((a) => ({ id: Math.random().toString(36).slice(2), uri: a.uri, seconds: Math.round((a.duration ?? 0) / 1000) || 10 }))]);
  };

  return (
    <View style={[styles.card, { backgroundColor: flat ? colors.surface : tint }, flat && styles.cardFlat]}>
      <View style={{ gap: space.sm }}>
        <Text variant="caption" color={colors.inkMuted}>
          {TAG[kind]}
        </Text>
        <Text style={styles.question}>{prompt.text}</Text>
      </View>

      {prompt.choices ? (
        <View style={styles.choices}>
          {prompt.choices.map((c) => {
            const on = choice === c;
            return (
              <PressableScale
                key={c}
                onPress={() => {
                  haptic.tap();
                  setChoice(on ? null : c);
                }}
                style={[styles.choice, on && styles.choiceOn]}>
                <Text variant="bodyBold" color={on ? colors.onInk : colors.ink} style={{ fontSize: 14 }}>
                  {c}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      ) : null}

      <View style={styles.answerBox}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={prompt.choices ? 'Add a line if you like…' : 'Write a line or two…'}
          placeholderTextColor={colors.inkFaint}
          multiline
          style={styles.input}
        />
        {photos.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {photos.map((u, i) => (
              <PhotoTile key={u + i} uri={u} style={{ width: 64, height: 64 }} radius={radii.sm} />
            ))}
          </ScrollView>
        ) : null}
        {videos.map((v) => (
          <VideoTile key={v.id} clip={v} style={{ height: 160 }} />
        ))}
        {audio.map((a) => (
          <Animated.View key={a.id} entering={FadeIn}>
            <AudioChip clip={a} />
          </Animated.View>
        ))}
        {recording ? (
          <Recorder
            kind={recording}
            onCancel={() => setRecording(null)}
            onDone={(clip) => {
              setAudio((a) => [...a, clip]);
              setRecording(null);
            }}
          />
        ) : (
          <View style={styles.tools}>
            <Tool label="Photo" icon="camera" hot={prompt.invite === 'photo'} onPress={pick} />
            <Tool label="Voice note" icon="mic" hot={prompt.invite === 'voice'} onPress={() => setRecording('voice')} />
            <Tool label="Sound" icon="sound" hot={prompt.invite === 'sound'} onPress={() => setRecording('sound')} />
            <Tool label="Video" icon="video" pro={plan !== 'pro'} onPress={pickVideo} />
          </View>
        )}
      </View>

      {transcript && aiHelper && !tidied ? (
        <PressableScale
          onPress={async () => {
            setThinking(true);
            const out = await runHelper(transcript);
            setEngine(out.engine);
            setTidied(out.text);
            setThinking(false);
          }}
          disabled={thinking}
          style={styles.helperBtn}>
          <Text variant="bodyBold" style={{ fontSize: 14 }}>
            {thinking ? '✨ Writing…' : '✨ Turn my voice note into a paragraph'}
          </Text>
        </PressableScale>
      ) : null}
      {tidied ? (
        <Animated.View entering={FadeInDown.duration(260)} style={styles.helper}>
          <Text variant="body">{tidied}</Text>
          <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
            {followUps(prompt.text).map((f) => (
              <View key={f} style={styles.follow}>
                <Text variant="small">{f}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="small" color={colors.inkMuted} style={{ flex: 1 }}>
              {(engine ? engine !== 'Baby Boop server' : runtime === 'device')
                ? `Written on this device${engine ? ` (${engine})` : ''}. Nothing left it.`
                : 'Your phone can’t run the helper, so we used our server for the words only. Never photos or sound, never used for training.'}
            </Text>
            <PressableScale
              onPress={() => {
                setText(tidied);
                setTidied(null);
              }}>
              <Text variant="bodyBold" color={colors.accent} style={{ marginLeft: space.md }}>
                Use this
              </Text>
            </PressableScale>
          </View>
        </Animated.View>
      ) : null}

      <View style={styles.footer}>
        {onSkip ? (
          <PressableScale onPress={onSkip}>
            <Text variant="bodyBold" color={colors.inkMuted} style={{ fontSize: 14 }}>
              Skip for now
            </Text>
          </PressableScale>
        ) : (
          <View />
        )}
        <PressableScale onPress={() => has && save()} style={[styles.save, !has && { opacity: 0.35 }]} disabled={!has}>
          <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 14 }}>
            Add to this month
          </Text>
        </PressableScale>
      </View>
    </View>
  );
}

function Tool({ label, icon, hot, pro, onPress }: { label: string; icon: IconName; hot?: boolean; pro?: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={[styles.tool, hot && styles.toolHot]}>
      <ThreadIcon name={icon} size={17} color={hot ? colors.accent : colors.ink} draw={false} />
      <Text variant="bodyBold" style={{ fontSize: 13 }} color={hot ? colors.accent : colors.ink}>
        {label}
      </Text>
      {pro ? (
        <View style={styles.proTag}>
          <Text variant="bodyBold" style={{ fontSize: 10 }} color={colors.onInk}>
            PRO
          </Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  card: { borderRadius: radii.xl, padding: space.xl, gap: space.lg },
  cardFlat: { borderWidth: 1, borderColor: colors.hairline, borderRadius: radii.lg, padding: space.lg },
  question: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: colors.ink },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  choice: {
    paddingHorizontal: 16,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  choiceOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  answerBox: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: space.md, gap: space.md },
  input: {
    minHeight: 64,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
    textAlignVertical: 'top',
    outlineStyle: 'none',
  } as object,
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, borderTopWidth: 1, borderTopColor: colors.hairline, paddingTop: space.md },
  tool: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
  },
  toolHot: { backgroundColor: colors.accentSoft },
  proTag: { backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 5, paddingVertical: 1 },
  helperBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    height: 38,
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  helper: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: space.lg, gap: space.md, borderWidth: 1, borderColor: colors.accentSoft },
  follow: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill, backgroundColor: colors.surfaceSoft },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  save: { backgroundColor: colors.ink, height: 44, paddingHorizontal: 20, borderRadius: radii.pill, justifyContent: 'center' },
  dotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.hairline },
  dotOn: { width: 18, backgroundColor: colors.accent },
  arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSoft },
  toast: {
    position: 'absolute',
    top: 40,
    alignSelf: 'center',
    backgroundColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
});
