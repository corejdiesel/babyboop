import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { ReaderRow } from '@/components/ReaderRow';
import { Button, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';
import { ThreadIcon } from '@/components/Thread';

const TIERS = [
  { icon: 'mic' as const, title: 'Text invite', body: 'A personal link that works once, tied to their number. Opening it lets them straight in.' },
  { icon: 'month' as const, title: 'Email invite', body: 'They confirm their mobile with a 6-digit code before they can see photos.' },
  { icon: 'circle' as const, title: 'Share link', body: 'For Instagram or a group chat. They verify by code, then you approve them.' },
];

export default function Circle() {
  const readers = useStore((s) => s.readers);
  const removeReader = useStore((s) => s.removeReader);
  const markInvited = useStore((s) => s.markInvited);
  const childName = useStore((s) => s.children[0]?.name) || 'your little one';
  const verified = readers.filter((r) => r.status === 'verified').length;
  const pending = readers.filter((r) => r.status === 'pending_approval');
  const others = readers.filter((r) => r.status !== 'pending_approval');

  return (
    <AppScreen title={`${childName}’s`} italic="people.">
      {pending.length ? (
        <Rise index={1} style={styles.box}>
          <Text variant="bodyBold">Waiting for you</Text>
          <Text variant="small" color={colors.inkMuted}>
            They used your share link and confirmed their phone. Let them in?
          </Text>
          {pending.map((r) => (
            <ReaderRow key={r.id} reader={r} onRemove={() => removeReader(r.id)} onInvite={() => markInvited(r.id)} />
          ))}
        </Rise>
      ) : null}

      <Rise index={2} style={[styles.box, { backgroundColor: colors.surface,  }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="bodyBold">
            {readers.length} {readers.length === 1 ? 'person' : 'people'}
          </Text>
          <Text variant="small" color={colors.inkMuted}>
            {verified} verified
          </Text>
        </View>
        {others.length === 0 ? (
          <Text variant="body" color={colors.inkMuted}>
            Nobody yet. Start with the grandparents, they’ve been waiting.
          </Text>
        ) : (
          others.map((r) => <ReaderRow key={r.id} reader={r} onRemove={() => removeReader(r.id)} onInvite={() => markInvited(r.id)} />)
        )}
        <Button label="Invite someone" onPress={() => router.push('/add-reader')} />
        {verified ? <Button kind="secondary" label="Who’s seen what" onPress={() => router.push('/engagement')} /> : null}
      </Rise>

      <Rise index={3} style={{ gap: space.md }}>
        <Text variant="title">Three ways in</Text>
        {TIERS.map((t) => (
          <View key={t.title} style={styles.tier}>
            <ThreadIcon name={t.icon} size={22} draw={false} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodyBold">{t.title}</Text>
              <Text variant="small" color={colors.inkMuted}>
                {t.body}
              </Text>
            </View>
          </View>
        ))}
        <Text variant="small" color={colors.inkMuted}>
          Updates arrive by email, or by text if someone hasn’t added an email. If they stop opening emails, we switch them back to
          texts.
        </Text>
      </Rise>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surfaceTint, borderRadius: radii.xl, padding: space.lg, gap: space.md },
  tier: { flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.surfaceSoft },
});
