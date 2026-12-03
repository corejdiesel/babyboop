import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThreadIcon } from './Thread';
import { PressableScale, Text } from './ui';
import { colors, radii, space } from '@/theme/tokens';

/** Shown under locked months on Lite. Readers can gift Pro to the family. */
export function UnlockRow({ reader }: { reader?: boolean }) {
  return (
    <View style={styles.row}>
      <ThreadIcon name="lock" size={18} color={colors.ink} draw={false} />
      <Text variant="small" style={{ flex: 1 }}>
        Kept safe forever. Pro opens every photo from every month, and anyone in the circle can pay for it.
      </Text>
      <PressableScale onPress={() => router.push(reader ? '/premium?gift=1' : '/premium')} style={styles.btn}>
        <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 12 }}>
          {reader ? 'Gift Pro' : 'Unlock'}
        </Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceTint, borderRadius: radii.md, padding: space.md },
  btn: { backgroundColor: colors.ink, borderRadius: radii.pill, paddingHorizontal: 12, height: 32, justifyContent: 'center' },
});
