import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { PhotoTile } from '@/components/Media';
import { PressableScale, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/**
 * Collections: themed albums that build across months (Firsts, Funny faces…).
 * Open by default; private (locked) collections are part of Plus.
 */
export default function Collections() {
  const { collections, moments, plan } = useStore();
  const all = [...collections, { id: 'private', name: 'Just for us', emoji: '🔒', tint: '#E3D4FF', locked: true }];

  return (
    <AppScreen kicker="Collections" title="Little things," italic="kept together.">
      <Rise index={1} style={styles.grid}>
        {all.map((c) => {
          const items = moments.filter((m) => m.collectionId === c.id);
          const cover = items.flatMap((m) => m.photos).slice(0, 3);
          const sounds = items.reduce((n, m) => n + (m.audio?.length ?? 0), 0);
          const locked = c.locked && plan !== 'plus';
          return (
            <PressableScale
              key={c.id}
              onPress={() => (locked ? router.push('/premium') : router.push({ pathname: '/collection/[id]', params: { id: c.id } }))}
              style={styles.card}
              scaleTo={0.98}>
              <View style={[styles.cover, { backgroundColor: c.tint }]}>
                {cover.length ? (
                  <View style={styles.coverStack}>
                    {cover.map((u, i) => (
                      <PhotoTile
                        key={u + i}
                        uri={u}
                        radius={radii.sm}
                        style={[styles.coverPhoto, { transform: [{ rotate: `${(i - 1) * 7}deg` }, { translateX: (i - 1) * 18 }], zIndex: i === 1 ? 2 : 1 }]}
                      />
                    ))}
                  </View>
                ) : (
                  <Text style={{ fontSize: 40 }}>{c.emoji}</Text>
                )}
                {locked ? (
                  <View style={styles.lock}>
                    <Text variant="bodyBold" style={{ fontSize: 11 }}>
                      🔒 Plus
                    </Text>
                  </View>
                ) : null}
              </View>
              <View style={{ gap: 2 }}>
                <Text variant="bodyBold">{c.name}</Text>
                <Text variant="small" color={colors.inkMuted}>
                  {locked ? 'Private to you two' : `${items.length} moments${sounds ? ` · ${sounds} sounds` : ''}`}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </Rise>
      <Rise index={2}>
        <View style={styles.note}>
          <Text variant="bodyBold">How collections work</Text>
          <Text variant="small" color={colors.inkMuted}>
            Tag any moment into a collection and it builds up month after month. Your circle sees collections in each issue. Private
            collections stay between the two of you.
          </Text>
        </View>
      </Rise>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  card: { flexBasis: '47%', flexGrow: 1, gap: space.sm },
  cover: { height: 150, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  coverStack: { width: 80, height: 96, alignItems: 'center', justifyContent: 'center' },
  coverPhoto: { position: 'absolute', width: 72, height: 92, borderWidth: 3, borderColor: '#fff' },
  lock: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 3 },
  note: { backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg, gap: space.xs },
});
