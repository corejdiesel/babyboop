import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { LifetimeSlider } from './LifetimeSlider';
import { UnlockRow } from './Unlock';
import { PhotoTile, VideoTile } from './Media';
import { ThreadIcon } from './Thread';
import { haptic, PressableScale, Text } from './ui';
import { isLockedMonth, seededIndex } from '@/lib/access';
import { ageLabel, monthName } from '@/lib/dates';
import { type Moment, useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const FOLDER_TINTS = ['#FDF3F7', '#EEF6FE', '#FFF9E6', '#F4EFFE'];

type Item = { key: string; kind: 'photo' | 'video' | 'sound'; uri?: string; seconds?: number; label?: string; moment: Moment };

function itemsOf(ms: Moment[]): Item[] {
  return ms.flatMap((m) => [
    ...m.photos.map((u, i) => ({ key: `${m.id}p${i}`, kind: 'photo' as const, uri: u, moment: m })),
    ...(m.videos ?? []).map((v) => ({ key: v.id, kind: 'video' as const, uri: v.uri, seconds: v.seconds, moment: m })),
    ...(m.audio ?? []).map((a) => ({ key: a.id, kind: 'sound' as const, seconds: a.seconds, label: a.label ?? 'Voice note', moment: m })),
  ]);
}

/**
 * The circle Library: every photo, video and sound ever shared, in one folder
 * per child (plus a family folder for moments about more than one). Each
 * child's albums live inside their folder. Parents and verified readers see
 * the same shape; readers never see private albums.
 */
export function Library({ reader = false }: { reader?: boolean }) {
  const { children, moments, collections, plan, allowPrinting } = useStore();
  const multi = children.length > 1;
  const folders = [
    ...children.map((c) => ({ id: c.id, name: c.name, sub: ageLabel(new Date(c.dob)) })),
    ...(multi ? [{ id: 'family', name: 'Together', sub: 'Moments with everyone' }] : []),
  ];
  const [folder, setFolder] = useState(folders[0]?.id ?? '');

  const inFolder = moments.filter((m) =>
    folder === 'family' ? m.childIds.length > 1 : multi ? m.childIds.length === 1 && m.childIds[0] === folder : true,
  );
  const months = [...new Set(inFolder.map((m) => m.issue))].sort().reverse();
  const albums = collections.filter((c) => inFolder.some((m) => m.collectionId === c.id));

  return (
    <View style={{ gap: space.xl }}>
      {multi ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.folders} style={{ marginHorizontal: -space.gutter }}>
          {folders.map((f, i) => {
            const on = folder === f.id;
            const count = itemsOf(
              moments.filter((m) => (f.id === 'family' ? m.childIds.length > 1 : m.childIds.length === 1 && m.childIds[0] === f.id)),
            ).length;
            return (
              <PressableScale
                key={f.id}
                onPress={() => {
                  haptic.tap();
                  setFolder(f.id);
                }}
                scaleTo={0.98}
                style={[styles.folder, { backgroundColor: FOLDER_TINTS[i % FOLDER_TINTS.length] }, on && styles.folderOn]}>
                <Text style={styles.folderName}>{f.name}</Text>
                <Text variant="small" color={colors.inkMuted}>
                  {f.sub}
                </Text>
                <Text variant="small" color={colors.inkMuted} style={{ fontFamily: fonts.bodyBold, marginTop: 6 }}>
                  {count} {count === 1 ? 'thing' : 'things'}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      ) : null}

      <Animated.View key={folder} entering={FadeIn.duration(260)} style={{ gap: space.xl }}>
        {children.find((c) => c.id === folder) ? (
          <View style={{ gap: space.md }}>
            <Text variant="title">{children.find((c) => c.id === folder)?.name}’s lifetime</Text>
            <LifetimeSlider child={children.find((c) => c.id === folder)!} reader={reader} />
          </View>
        ) : null}
        {albums.length ? (
          <View style={{ gap: space.md }}>
            <Text variant="title">Albums</Text>
            <View style={styles.albums}>
              {albums.map((c) => {
                const ms = inFolder.filter((m) => m.collectionId === c.id);
                const cover = ms.flatMap((m) => m.photos)[0];
                return (
                  <PressableScale
                    key={c.id}
                    onPress={() => router.push({ pathname: '/collection/[id]', params: { id: c.id } })}
                    style={styles.album}
                    scaleTo={0.98}>
                    <View style={[styles.albumCover, { backgroundColor: c.tint }]}>
                      {cover ? <PhotoTile uri={cover} radius={radii.md} style={StyleSheet.absoluteFill} /> : <Text style={{ fontSize: 30 }}>{c.emoji}</Text>}
                    </View>
                    <Text variant="bodyBold" style={{ fontSize: 14 }}>
                      {c.name}
                    </Text>
                    <Text variant="small" color={colors.inkMuted}>
                      {itemsOf(ms).length} saved
                    </Text>
                  </PressableScale>
                );
              })}
              {!reader ? (
                <PressableScale onPress={() => router.push(plan === 'pro' ? '/collections' : '/premium')} style={styles.album} scaleTo={0.98}>
                  <View style={[styles.albumCover, { backgroundColor: colors.lilac }]}>
                    <ThreadIcon name="lock" size={26} color={colors.ink} />
                  </View>
                  <Text variant="bodyBold" style={{ fontSize: 14 }}>
                    Just for us
                  </Text>
                  <Text variant="small" color={colors.inkMuted}>
                    {plan === 'pro' ? 'Private' : 'Pro'}
                  </Text>
                </PressableScale>
              ) : null}
            </View>
          </View>
        ) : null}

        {months.map((k) => {
          const d = new Date(`${k}-02`);
          const locked = isLockedMonth(plan, k);
          const items = itemsOf(inFolder.filter((m) => m.issue === k));
          if (!items.length) return null;
          const photoIdx = items.map((it, j) => (it.kind === 'photo' ? j : -1)).filter((j) => j >= 0);
          const open = photoIdx.length ? photoIdx[seededIndex(`${folder}:${k}`, photoIdx.length)] : -1;
          return (
            <Animated.View key={k} layout={LinearTransition} style={{ gap: space.md }}>
              <View style={styles.monthHead}>
                <Text variant="title">
                  {monthName(d)} <Text variant="title" color={colors.inkFaint}>{d.getFullYear()}</Text>
                </Text>
                <Text variant="small" color={colors.inkMuted}>
                  {locked ? `1 of ${items.length} open` : `${items.length} ${items.length === 1 ? 'thing' : 'things'}`}
                </Text>
              </View>
              <View style={styles.grid}>
                {items.map((it, j) => (
                  <Tile key={it.key} it={it} locked={locked && j !== open} />
                ))}
              </View>
              {locked ? <UnlockRow reader={reader} /> : null}
            </Animated.View>
          );
        })}

        {reader ? (
          <View style={styles.readerNote}>
            <Text variant="small" color={colors.inkMuted}>
              {allowPrinting
                ? 'Tap anything to save it, or order prints. Photos and sounds open only on verified phones.'
                : 'You can view everything here. Saving and printing are switched off for this circle.'}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

function Tile({ it, locked = false }: { it: Item; locked?: boolean }) {
  const blurred = locked;
  const lockBadge = locked ? (
    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
      <View style={styles.lockBadge}>
        <ThreadIcon name="lock" size={16} color={colors.ink} draw={false} />
      </View>
    </View>
  ) : null;
  if (locked)
    return (
      <View style={styles.tile}>
        {it.kind === 'sound' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.blue }]} /> : <PhotoTile uri={it.uri ?? ''} blurred radius={radii.sm} style={StyleSheet.absoluteFill} />}
        {lockBadge}
      </View>
    );
  if (it.kind === 'video') return <VideoTile clip={{ id: it.key, uri: it.uri ?? '', seconds: it.seconds ?? 0 }} blurred={blurred} style={styles.tile} />;
  if (it.kind === 'sound')
    return (
      <View style={[styles.tile, styles.soundTile]}>
        <ThreadIcon name="sound" size={26} color="#3E7FC1" draw={false} />
        <Text variant="small" align="center" numberOfLines={2} style={{ fontSize: 11, opacity: blurred ? 0.3 : 1 }}>
          {it.label}
        </Text>
      </View>
    );
  return <PhotoTile uri={it.uri ?? ''} blurred={blurred} radius={radii.sm} style={styles.tile} />;
}

const styles = StyleSheet.create({
  folders: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.gutter },
  folder: { width: 150, borderRadius: radii.lg, borderTopLeftRadius: 6, padding: space.md, paddingTop: space.lg, gap: 2, borderWidth: 2, borderColor: 'transparent' },
  folderOn: { borderColor: colors.ink },
  folderName: { fontFamily: fonts.display, fontSize: 20, color: colors.ink },
  albums: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  album: { width: 104, gap: 4 },
  albumCover: { width: 104, height: 104, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  monthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tile: { flexBasis: '32%', flexGrow: 1, maxWidth: '33%', aspectRatio: 1, borderRadius: radii.sm, overflow: 'hidden' },
  soundTile: { backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 },
  lockBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  readerNote: { backgroundColor: colors.surfaceSoft, borderRadius: radii.md, padding: space.md },
});
