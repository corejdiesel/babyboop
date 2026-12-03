import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOutLeft, LinearTransition, ZoomIn } from 'react-native-reanimated';

import { PressableScale, Pill, Text } from './ui';
import { prettyPhone, type Reader } from '@/lib/store';
import { colors, motion, radii, space } from '@/theme/tokens';

const STATUS = {
  not_invited: { label: 'Not invited yet', tone: 'neutral' },
  invited: { label: 'Invite sent', tone: 'warn' },
  pending_approval: { label: 'Waiting for you', tone: 'pink' },
  verified: { label: 'Verified', tone: 'success' },
} as const;

export function ReaderRow({
  reader,
  onRemove,
  onInvite,
}: {
  reader: Reader;
  onRemove?: () => void;
  onInvite?: () => void;
}) {
  const s = STATUS[reader.status];
  return (
    <Animated.View
      entering={ZoomIn.springify().damping(motion.spring.damping)}
      exiting={FadeOutLeft.duration(220)}
      layout={LinearTransition.springify().damping(18)}
      style={styles.row}>
      <View style={styles.avatar}>
        <Text variant="bodyBold" style={{ fontSize: 17 }}>{initials(reader.name)}</Text>
      </View>
      <PressableScale
        style={{ flex: 1, gap: 2 }}
        scaleTo={0.99}
        onPress={() => router.push({ pathname: '/reader/[id]', params: { id: reader.id } })}
        accessibilityRole="button"
        accessibilityLabel={`${reader.name}, details`}>
        <Text variant="bodyBold">{reader.name}</Text>
        <Text variant="small" color={colors.inkMuted}>
          {reader.relationship} · {reader.delivery === 'post' ? 'Post edition' : reader.phone ? prettyPhone(reader.phone) : reader.email}
          {reader.canPrint === false ? ' · no printing' : ''}
        </Text>
        <View style={{ marginTop: 4 }}>
          <Pill label={s.label} tone={s.tone} />
        </View>
      </PressableScale>
      <View style={{ alignItems: 'flex-end', gap: space.sm }}>
        {onInvite && (reader.status === 'not_invited' || reader.status === 'pending_approval') ? (
          <PressableScale onPress={onInvite} style={styles.invite} accessibilityRole="button">
            <Text variant="bodyBold" color={colors.onInk} style={{ fontSize: 13 }}>
              {reader.status === 'pending_approval' ? 'Let in' : 'Invite'}
            </Text>
          </PressableScale>
        ) : null}
        {onRemove ? (
          <PressableScale onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remove ${reader.name}`}>
            <Text variant="small" color={colors.inkMuted}>
              Remove
            </Text>
          </PressableScale>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSoft,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invite: {
    backgroundColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});

/** "Great-Nana Joan" → "J", "Jess Taylor" → "JT". */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter((w) => !/^(great-)?(nana|grandma|grandad|grandpa|granny|auntie|aunt|uncle)$/i.test(w));
  return (words.length ? words : [name]).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}
