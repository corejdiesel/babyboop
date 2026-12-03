import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { AudioChip, PhotoTile, VideoTile } from './Media';
import { PressableScale, Text } from './ui';
import { prettyDate } from '@/lib/dates';
import { type Moment, useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';

/** One saved moment: photos, the question it answered, words, a choice, clips. */
export function MomentCard({ moment, reader = false }: { moment: Moment; reader?: boolean }) {
  const removeMoment = useStore((s) => s.removeMoment);
  const photos = moment.photos;
  return (
    <Animated.View exiting={FadeOut.duration(200)} layout={LinearTransition.springify()} style={styles.card}>
      {photos.length === 1 ? <PhotoTile uri={photos[0]} style={{ height: 220 }} radius={radii.md} /> : null}
      {photos.length > 1 ? (
        <View style={styles.grid}>
          {photos.slice(0, 4).map((u, i) => (
            <PhotoTile key={u + i} uri={u} style={{ flexBasis: '48.5%', flexGrow: 1, height: 130 }} radius={radii.sm} />
          ))}
        </View>
      ) : null}
      {moment.videos?.map((v) => <VideoTile key={v.id} clip={v} style={{ height: 220 }} />)}
      <View style={{ gap: 6 }}>
        {moment.prompt ? (
          <Text variant="small" color={colors.accent} style={{ fontFamily: fonts.displayLight, fontSize: 14 }}>
            {moment.prompt}
          </Text>
        ) : null}
        {moment.choice ? (
          <View style={styles.choice}>
            <Text variant="bodyBold" style={{ fontSize: 14 }}>
              {moment.choice}
            </Text>
          </View>
        ) : null}
        {moment.text ? <Text variant="body" style={{ fontSize: 16, lineHeight: 23 }}>{moment.text}</Text> : null}
      </View>
      {moment.audio?.map((a) => <AudioChip key={a.id} clip={a} />)}
      {reader ? null : (
        <View style={styles.meta}>
          <Text variant="small" color={colors.inkFaint}>
            {prettyDate(new Date(moment.createdAt))}
            {photos.length > 4 ? ` · +${photos.length - 4} more` : ''}
          </Text>
          <PressableScale onPress={() => removeMoment(moment.id)} accessibilityLabel="Delete moment">
            <Text variant="small" color={colors.inkFaint}>
              Remove
            </Text>
          </PressableScale>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: space.md,
    gap: space.md,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: { alignSelf: 'flex-start', backgroundColor: colors.surfaceSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6 },
  meta: { flexDirection: 'row', justifyContent: 'space-between' },
});
