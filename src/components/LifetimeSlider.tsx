import { router } from 'expo-router';
import { useState } from 'react';
import { type GestureResponderEvent, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { PhotoTile } from './Media';
import { ThreadIcon } from './Thread';
import { UnlockRow } from './Unlock';
import { haptic, PressableScale, Text } from './ui';
import { isLockedMonth, seededIndex } from '@/lib/access';
import { issueKey, monthName } from '@/lib/dates';
import { type Child, useStore } from '@/lib/store';
import { colors, fonts, radii, ribbon, space } from '@/theme/tokens';

const H = 64;

/** One entry per month from the bump (5 months before birth) to now. */
function monthsFor(child: Child, now = new Date()) {
  const dob = new Date(child.dob);
  const start = new Date(dob.getFullYear(), dob.getMonth() - 5, 1);
  const out: { key: string; date: Date; age: string }[] = [];
  for (let d = new Date(start); d <= now; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const m = (d.getFullYear() - dob.getFullYear()) * 12 + d.getMonth() - dob.getMonth();
    const age = m < 0 ? `Bump, ${Math.min(40, 40 + Math.round(m * 4.3))} weeks` : m === 0 ? 'Born' : m < 24 ? `${m} month${m === 1 ? '' : 's'}` : `${Math.floor(m / 12)} years`;
    out.push({ key: issueKey(d), date: d, age });
  }
  return out;
}

/** The thread as a timeline: a gentle wave sampled into points. */
function wave(w: number) {
  const pts: [number, number][] = [];
  for (let x = 12; x <= w - 12; x += 3) pts.push([x, H / 2 + Math.sin(x / 38) * 12 + Math.sin(x / 91) * 6]);
  let len = 0;
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    acc.push(len);
  }
  return { d: 'M' + pts.map((p) => p.join(' ')).join(' L'), pts, acc, len };
}

/**
 * Lifetime slider: drag along the thread from bump to now. The thread is
 * drawn in rose up to the chosen month and pale blue beyond it; the card above
 * shows that month's photos, milestone and issue.
 */
export function LifetimeSlider({ child, reader = false }: { child: Child; reader?: boolean }) {
  const moments = useStore((s) => s.moments);
  const plan = useStore((s) => s.plan);
  const months = monthsFor(child);
  const [w, setW] = useState(0);
  const [i, setI] = useState(months.length - 1);
  const geo = w ? wave(w) : null;
  const n = months.length;
  const sel = months[Math.min(i, n - 1)];
  const ms = moments.filter((m) => m.issue === sel.key && m.childIds.includes(child.id));
  const allPhotos = ms.flatMap((m) => m.photos);
  const locked = isLockedMonth(plan, sel.key);
  const open = seededIndex(`${child.id}:${sel.key}`, allPhotos.length);
  const photos = locked && allPhotos.length ? [allPhotos[open], ...allPhotos.filter((_, k) => k !== open)].slice(0, 4) : allPhotos.slice(0, 4);
  const milestone = ms.find((m) => m.collectionId === 'firsts') ?? ms[0];

  const pick = (e: GestureResponderEvent) => {
    if (!w) return;
    const x = e.nativeEvent.locationX;
    const next = Math.max(0, Math.min(n - 1, Math.round(((x - 12) / (w - 24)) * (n - 1))));
    if (next !== i) {
      haptic.tap();
      setI(next);
    }
  };

  const at = (k: number) => {
    if (!geo) return [0, 0] as [number, number];
    const idx = Math.round((k / Math.max(1, n - 1)) * (geo.pts.length - 1));
    return geo.pts[idx];
  };
  const thumb = at(i);
  const drawn = geo ? geo.acc[Math.round((i / Math.max(1, n - 1)) * (geo.pts.length - 1))] : 0;

  return (
    <View style={styles.wrap}>
      <Animated.View key={sel.key} entering={FadeIn.duration(220)} style={styles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={styles.age}>{sel.age}</Text>
          <Text variant="small" color={colors.inkMuted}>
            {monthName(sel.date)} {sel.date.getFullYear()}
          </Text>
        </View>
        {photos.length ? (
          <View style={styles.strip}>
            {photos.map((u, k) => (
              <View key={u + k} style={{ flex: 1, aspectRatio: 1 }}>
                <PhotoTile uri={u} radius={radii.sm} blurred={locked && k > 0} style={StyleSheet.absoluteFill} />
                {locked && k > 0 ? (
                  <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                    <ThreadIcon name="lock" size={16} color={colors.ink} draw={false} />
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
        <Text variant="body" color={milestone ? colors.ink : colors.inkMuted} numberOfLines={2}>
          {milestone ? milestone.text || milestone.prompt : `Nothing saved for ${monthName(sel.date)} yet.`}
        </Text>
        {locked && ms.length ? <UnlockRow reader={reader} /> : null}
        {ms.length && !locked ? (
          <PressableScale onPress={() => router.push('/read')} style={{ alignSelf: 'flex-start' }}>
            <Text variant="bodyBold" color={colors.accent} style={{ fontSize: 14 }}>
              Open the {monthName(sel.date)} issue ›
            </Text>
          </PressableScale>
        ) : null}
      </Animated.View>

      <View
        style={[{ height: H }, { userSelect: 'none' } as object]}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
        accessibilityRole="adjustable"
        accessibilityLabel={`${child.name}'s lifetime, ${sel.age}`}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => setI((v) => Math.max(0, Math.min(n - 1, v + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}>
        {geo ? (
          <Svg width={w} height={H} pointerEvents="none">
            <Path d={geo.d} stroke={ribbon.blue} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path
              d={geo.d}
              stroke={ribbon.rose}
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={[drawn, geo.len + 10]}
            />
            {months.map((m, k) =>
              m.date.getMonth() === 0 || k === 0 || m.age === 'Born' ? (
                <Circle key={m.key} cx={at(k)[0]} cy={at(k)[1]} r={3} fill="#fff" />
              ) : null,
            )}
            <Circle cx={thumb[0]} cy={thumb[1]} r={13} fill="#fff" stroke={colors.accent} strokeWidth={3} />
          </Svg>
        ) : null}
      </View>
      <View style={styles.ends}>
        <Text variant="small" color={colors.inkMuted}>
          Bump
        </Text>
        <Text variant="small" color={colors.inkMuted}>
          Now
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline, borderRadius: radii.lg, padding: space.lg, gap: space.md },
  age: { fontFamily: fonts.display, fontSize: 26, color: colors.ink, letterSpacing: -0.4 },
  strip: { flexDirection: 'row', gap: 4 },
  ends: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
});
