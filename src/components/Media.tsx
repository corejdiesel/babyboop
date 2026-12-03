import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptic, PressableScale, Text } from './ui';
import { playUri, type Recording, startRecording } from '@/lib/audio';
import type { AudioClip, VideoClip } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/**
 * Photo tile. Real photos are local URIs; demo photos are "demo:<tint>:<emoji>"
 * so the gallery and demo look finished without using anyone's real child.
 */
export function PhotoTile({
  uri,
  style,
  blurred = false,
  radius = radii.md,
}: {
  uri: string;
  style?: StyleProp<ViewStyle>;
  blurred?: boolean;
  radius?: number;
}) {
  if (uri.startsWith('demo:')) {
    const [, tint, emoji] = uri.split(':');
    return (
      <View style={[{ borderRadius: radius, overflow: 'hidden' }, style]}>
        <LinearGradient colors={[tint, '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1.2 }} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 44, opacity: blurred ? 0.25 : 1 }}>{emoji}</Text>
        </View>
        {blurred ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.35)' }]} /> : null}
      </View>
    );
  }
  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden', backgroundColor: colors.surfaceSoft }, style]}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={blurred ? 40 : 0} transition={250} />
    </View>
  );
}

/** A video clip (Pro). Shows its poster frame, a play button and its length. */
export function VideoTile({
  clip,
  style,
  blurred = false,
}: {
  clip: VideoClip;
  style?: StyleProp<ViewStyle>;
  blurred?: boolean;
}) {
  return (
    <View style={style}>
      <PhotoTile uri={clip.uri} blurred={blurred} radius={radii.md} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={styles.vPlay}>
          <Text style={{ color: '#fff', fontSize: 18, marginLeft: 3 }}>▶</Text>
        </View>
      </View>
      <View style={styles.vLen}>
        <Text variant="small" style={{ fontFamily: 'HankenGrotesk_500Medium', fontSize: 12 }} color="#fff">
          {fmt(clip.seconds)}
        </Text>
      </View>
    </View>
  );
}

/** Deterministic bar heights so a clip always draws the same waveform. */
function bars(seed: string, n: number) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: n }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    const env = Math.sin((i / n) * Math.PI) * 0.6 + 0.4;
    return 0.2 + ((h % 1000) / 1000) * 0.8 * env;
  });
}

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
}

/**
 * An audio clip: play button, waveform and length. Voice notes can show their
 * transcript; sounds (giggles, babble) are audio only.
 */
export function AudioChip({ clip, compact = false }: { clip: AudioClip; compact?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const player = useRef<{ stop: () => void } | null>(null);
  const heights = bars(clip.id, compact ? 22 : 30);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      player.current?.stop();
    },
    [],
  );

  const toggle = () => {
    haptic.tap();
    if (playing) {
      if (timer.current) clearInterval(timer.current);
      player.current?.stop();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    if (clip.uri && pos === 0) player.current = playUri(clip.uri, () => undefined);
    const start = Date.now() - pos * 1000;
    timer.current = setInterval(() => {
      const t = (Date.now() - start) / 1000;
      if (t >= clip.seconds) {
        if (timer.current) clearInterval(timer.current);
        setPlaying(false);
        setPos(0);
      } else setPos(t);
    }, 80);
  };

  const done = pos / clip.seconds;
  const tint = clip.kind === 'sound' ? colors.blue : colors.accentSoft;
  const ink = clip.kind === 'sound' ? '#3E7FC1' : colors.accent;

  return (
    <View style={[styles.audio, { backgroundColor: tint }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <PressableScale onPress={toggle} style={[styles.play, { backgroundColor: ink }]} accessibilityLabel={playing ? 'Pause' : 'Play'}>
          <Text style={{ color: '#fff', fontSize: 14, marginLeft: playing ? 0 : 2 }}>{playing ? '❚❚' : '▶'}</Text>
        </PressableScale>
        <View style={styles.wave}>
          {heights.map((h, i) => (
            <View
              key={i}
              style={[styles.bar, { height: `${h * 100}%`, backgroundColor: i / heights.length <= done ? ink : 'rgba(42,33,37,0.18)' }]}
            />
          ))}
        </View>
        <Text variant="small" color={colors.ink} style={{ fontFamily: 'HankenGrotesk_500Medium', minWidth: 32 }}>
          {fmt(playing ? clip.seconds - pos : clip.seconds)}
        </Text>
      </View>
      {!compact && (clip.label || clip.transcript) ? (
        <Text variant="small" color={colors.inkMuted} style={{ marginTop: 6 }}>
          {clip.kind === 'sound' ? `🎵 ${clip.label ?? 'Sound'}` : `“${clip.transcript}”`}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Inline recorder. Voice notes are transcribed on the device; sounds are kept
 * as audio. Recording itself is simulated in this build (no microphone module
 * yet), so the flow and timings can be designed and tested.
 */
export function Recorder({
  kind,
  onDone,
  onCancel,
}: {
  kind: 'voice' | 'sound';
  onDone: (clip: AudioClip) => void;
  onCancel: () => void;
}) {
  const [secs, setSecs] = useState(0);
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);
  const rec = useRef<Promise<Recording> | null>(null);

  useEffect(() => {
    rec.current = startRecording({ transcribe: kind === 'voice' });
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    if (!reduce) pulse.set(withRepeat(withSequence(withTiming(1.25, { duration: 700, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 700 })), -1));
    return () => clearInterval(t);
  }, [pulse, reduce, kind]);

  const ring = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: 2 - pulse.value * 1.2 }));

  const stop = async () => {
    haptic.success();
    const r = rec.current ? await rec.current : null;
    const out = r ? await r.stop() : { seconds: secs };
    onDone({
      id: Math.random().toString(36).slice(2),
      kind,
      seconds: Math.max(out.seconds, 1),
      uri: out.uri,
      // Without a real recording (native preview, or mic blocked) use a sample so the helper flow can be seen.
      transcript: kind === 'voice' ? (out.transcript ?? (r?.live ? undefined : 'So um she found her feet this week and now she just won’t stop grabbing them and then she laughs at herself')) : undefined,
      label: kind === 'sound' ? 'Recorded sound' : undefined,
    });
  };
  const cancel = async () => {
    (rec.current ? await rec.current : null)?.cancel();
    onCancel();
  };

  return (
    <Animated.View entering={FadeIn.duration(220)} style={styles.recorder}>
      <View style={{ alignItems: 'center', justifyContent: 'center', width: 56, height: 56 }}>
        <Animated.View style={[styles.ring, ring]} />
        <PressableScale onPress={stop} style={styles.recDot} accessibilityLabel="Stop recording">
          <View style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: '#fff' }} />
        </PressableScale>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyBold">{kind === 'voice' ? 'Listening…' : 'Recording sound…'}</Text>
        <Text variant="small" color={colors.inkMuted}>
          {fmt(secs)} · {kind === 'voice' ? 'transcribed on your phone' : 'kept as audio, private like photos'}
        </Text>
      </View>
      <PressableScale onPress={cancel}>
        <Text variant="small" color={colors.inkMuted}>
          Cancel
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  audio: { borderRadius: radii.md, padding: space.md },
  vPlay: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(42,33,37,0.55)', alignItems: 'center', justifyContent: 'center' },
  vLen: { position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(42,33,37,0.6)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  play: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  wave: { flex: 1, height: 28, flexDirection: 'row', alignItems: 'center', gap: 2 },
  bar: { flex: 1, borderRadius: 2 },
  recorder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceTint,
  },
  ring: { position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accentSoft },
  recDot: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
});
