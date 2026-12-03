import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, ZoomIn } from 'react-native-reanimated';

import { AudioChip, PhotoTile, Recorder, VideoTile } from '@/components/Media';
import { ModalShell } from '@/components/ModalShell';
import { Button, Chip, Field, haptic, PressableScale, Text } from '@/components/ui';
import { issueKey, monthName } from '@/lib/dates';
import { photoLimit } from '@/lib/pricing';
import { type AudioClip, useStore, type VideoClip } from '@/lib/store';
import { colors, motion, radii, shadow, space } from '@/theme/tokens';
import { ThreadIcon } from '@/components/Thread';


/**
 * Add a moment: photos and/or a line of text, optionally answering a prompt.
 * Built for one-handed, 3am use: big targets, nothing required but one thing.
 */
// TODO(real): UPLOAD — resize on device, encryptMedia(), PUT to a presigned R2 URL, then POST the moment. Video: see docs/BACKEND.md §Video.
export default function Compose() {
  const params = useLocalSearchParams<{ prompt?: string; child?: string; demo?: string; text?: string; photos?: string }>();
  const collections = useStore((s) => s.collections);
  const plan = useStore((s) => s.plan);
  const usedThisMonth = useStore((s) => s.moments.filter((m) => m.issue === issueKey()).reduce((n, m) => n + m.photos.length, 0));
  const MAX_PHOTOS = Math.max(0, photoLimit(plan) - usedThisMonth);
  const children = useStore((s) => s.children);
  const addMoment = useStore((s) => s.addMoment);

  const [text, setText] = useState(params.demo ? 'First proper bath in the big tub. Splashed Dad, then looked shocked that water is wet.' : (params.text ?? ''));
  const [photos, setPhotos] = useState<string[]>(
    params.demo ? ['demo:#FFC9DE:🛁', 'demo:#BFE2FF:🐳', 'demo:#FFF0B3:🦆'] : params.photos ? params.photos.split('|').filter(Boolean) : [],
  );
  const [audio, setAudio] = useState<AudioClip[]>([]);
  const [videos, setVideos] = useState<VideoClip[]>([]);
  const [recording, setRecording] = useState<'voice' | 'sound' | null>(null);
  const [collectionId, setCollectionId] = useState<string | undefined>(params.demo ? 'funny' : undefined);
  const [childIds, setChildIds] = useState<string[]>(
    params.child ? [params.child] : children.map((c) => c.id),
  );
  const [saved, setSaved] = useState(false);
  const prompt = params.prompt || undefined;

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 0.85,
    });
    if (!res.canceled) setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS));
  };

  const pickVideo = async () => {
    if (plan !== 'pro') {
      router.push('/premium');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], videoMaxDuration: 60, quality: 0.8 });
    if (!res.canceled)
      setVideos((v) => [
        ...v,
        ...res.assets.map((a) => ({ id: Math.random().toString(36).slice(2), uri: a.uri, seconds: Math.round((a.duration ?? 0) / 1000) || 10 })),
      ]);
  };

  const canSave = text.trim().length > 0 || photos.length > 0 || audio.length > 0 || videos.length > 0;

  const save = () => {
    if (!canSave) return;
    addMoment({ text: text.trim(), photos, childIds, prompt, audio, videos, collectionId });
    haptic.success();
    setSaved(true);
    setTimeout(() => router.back(), 1100);
  };

  const toggleChild = (id: string) =>
    setChildIds((ids) => (ids.includes(id) ? (ids.length > 1 ? ids.filter((x) => x !== id) : ids) : [...ids, id]));

  return (
    <View style={{ flex: 1 }}>
      <ModalShell
        title="Add a moment"
        action={
          <PressableScale onPress={save} disabled={!canSave} accessibilityRole="button">
            <Text variant="bodyBold" color={canSave ? colors.ink : colors.inkFaint}>
              Save
            </Text>
          </PressableScale>
        }
        footer={<Button label={`Add to ${monthName(new Date())}’s issue`} onPress={save} disabled={!canSave} />}>
        {prompt ? (
          <View style={styles.promptCard}>
            <Text variant="caption" color={colors.inkMuted}>
              Answering
            </Text>
            <Text variant="title" style={{ fontSize: 20 }}>
              {prompt}
            </Text>
          </View>
        ) : null}

        <View style={{ gap: space.md }}>
          <Animated.View layout={LinearTransition.springify()} style={styles.grid}>
            {photos.map((uri, i) => (
              <Animated.View
                key={uri + i}
                entering={ZoomIn.springify().damping(motion.spring.damping)}
                exiting={FadeOut.duration(150)}
                style={styles.thumbWrap}>
                <PhotoTile uri={uri} style={styles.thumb} radius={radii.md} />
                <PressableScale
                  onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                  style={styles.removeBtn}
                  accessibilityLabel="Remove photo">
                  <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 12, lineHeight: 14 }}>
                    ✕
                  </Text>
                </PressableScale>
              </Animated.View>
            ))}
            {photos.length >= MAX_PHOTOS && plan !== 'pro' ? (
              <PressableScale onPress={() => router.push('/premium')} style={[styles.thumbWrap, styles.addTile]} accessibilityRole="button">
                <Text variant="small" align="center" color={colors.inkMuted}>
                  {'Lite holds 5 a month.\nMore with Pro'}
                </Text>
              </PressableScale>
            ) : null}
            {photos.length < MAX_PHOTOS ? (
<View style={photos.length ? undefined : { width: '100%' }}>
              <PressableScale onPress={pick} style={[photos.length ? styles.thumbWrap : styles.heroTile, styles.addTile]} accessibilityRole="button">
                <ThreadIcon name="camera" size={30} draw={false} />
                <Text variant="small" color={colors.inkMuted}>
                  {photos.length ? 'More' : 'Add photos'}
                </Text>
              </PressableScale>
              </View>
            ) : null}
          </Animated.View>
        </View>

        <Field
          placeholder={prompt ? 'Write as much or as little as you like…' : 'What happened? A line is plenty.'}
          multiline
          value={text}
          onChangeText={setText}
          autoFocus={!!prompt}
        />

        <View style={{ gap: space.sm }}>
          {videos.map((v) => (
            <VideoTile key={v.id} clip={v} style={{ height: 200 }} />
          ))}
          {audio.map((a) => (
            <AudioChip key={a.id} clip={a} />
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
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              <Chip label="Voice note" icon="mic" onPress={() => setRecording('voice')} />
              <Chip label="Sound" icon="sound" onPress={() => setRecording('sound')} />
              <Chip label={plan === 'pro' ? 'Video' : 'Video · Pro'} icon="video" onPress={pickVideo} />
            </View>
          )}
        </View>

        <View style={{ gap: 6 }}>
          <Text variant="caption" color={colors.inkMuted}>
            Add to an album
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {collections.map((c) => (
              <Chip
                key={c.id}
                label={c.name}
                selected={collectionId === c.id}
                onPress={() => setCollectionId((x) => (x === c.id ? undefined : c.id))}
              />
            ))}
          </View>
        </View>

        {children.length > 1 ? (
          <View style={{ gap: 6 }}>
            <Text variant="caption" color={colors.inkMuted}>
              Who’s it about?
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {children.map((c) => (
                <Chip key={c.id} label={c.name} selected={childIds.includes(c.id)} onPress={() => toggleChild(c.id)} />
              ))}
            </View>
          </View>
        ) : null}

        <Text variant="small" color={colors.inkMuted}>
          Saved to this month’s draft. Nothing is sent until the issue goes out, and you can change anything before
          then.
        </Text>
      </ModalShell>

      {saved ? (
        <Animated.View entering={FadeIn.duration(150)} style={styles.celebrate} pointerEvents="none">
          <Animated.View entering={ZoomIn.springify().damping(8).stiffness(260)} style={[styles.boopBubble, shadow]}>
            <ThreadIcon name="circle" size={48} color={colors.pinkDeep} />
            <Text variant="title">Boop!</Text>
            <Text variant="small" color={colors.inkMuted}>
              Added to {monthName(new Date())}
            </Text>
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radii.lg,
    padding: space.lg,
    gap: 6,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  thumbWrap: { width: 96, height: 96, borderRadius: radii.md, overflow: 'hidden' },
  thumb: { width: '100%', height: '100%' },
  // Empty state: the photo picker is the first thing on the sheet, full width, in the soft pink glow.
  heroTile: { width: '100%', height: 168, borderRadius: radii.lg, overflow: 'hidden' },
  addTile: {
    backgroundColor: colors.pinkSoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(42,33,37,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrate: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,240,246,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boopBubble: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: space.xl,
    paddingHorizontal: space.xxl,
    alignItems: 'center',
    gap: 4,
  },
});
