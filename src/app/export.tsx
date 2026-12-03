import { useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button, haptic, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/**
 * Export everything. Today: a JSON file of every moment, letter, reader and
 * setting on this device. TODO(real): a zip with every photo, video and sound
 * decrypted on this device (keys never leave it), streamed from R2.
 */
export default function Export() {
  const state = useStore();
  const [done, setDone] = useState(false);
  const photos = state.moments.reduce((n, m) => n + m.photos.length, 0);
  const sounds = state.moments.reduce((n, m) => n + (m.audio?.length ?? 0), 0);
  const videos = state.moments.reduce((n, m) => n + (m.videos?.length ? m.videos.length : 0), 0);

  const run = async () => {
    const { parentName, children, readers, moments, letters, collections, sendDay, plan } = state;
    const data = JSON.stringify({ exportedAt: new Date().toISOString(), parentName, children, sendDay, plan, readers, collections, letters, moments }, null, 2);
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `baby-boop-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      await Share.share({ message: data, title: 'Baby Boop export' });
    }
    haptic.success();
    setDone(true);
  };

  return (
    <AppScreen back tabs={false} kicker="Your data" title="Take it" italic="with you." right={<View />}>
      <Rise index={1} style={styles.box}>
        <Text variant="body">It’s yours, always. Export everything you’ve saved, any time, no questions asked.</Text>
        <Text variant="bodyBold">
          {state.moments.length} moments · {photos} photos · {videos} videos · {sounds} sounds · {state.letters.length} letters
        </Text>
        <Text variant="small" color={colors.inkMuted}>
          Photos, videos and sounds are decrypted on this device as they’re packed, so they never pass through our servers unlocked.
        </Text>
      </Rise>
      <Button label={done ? 'Exported ✓' : 'Export everything'} onPress={run} />
      <Text variant="small" color={colors.inkFaint} align="center">
        Preview: exports your words and the list of files. The full zip arrives with the backend.
      </Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.xl, gap: space.md },
});
