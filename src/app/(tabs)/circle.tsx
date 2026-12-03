import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReaderRow } from '@/components/ReaderRow';
import { SwirlBackground } from '@/components/SwirlBackground';
import { Button, Card, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, space } from '@/theme/tokens';

export default function Circle() {
  const insets = useSafeAreaInsets();
  const readers = useStore((s) => s.readers);
  const removeReader = useStore((s) => s.removeReader);
  const markInvited = useStore((s) => s.markInvited);
  const childName = useStore((s) => s.children[0]?.name) || 'your little one';
  const verified = readers.filter((r) => r.status === 'verified').length;

  return (
    <View style={{ flex: 1 }}>
      <SwirlBackground intensity={0.55} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + space.xl, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <Rise index={0} style={{ gap: 4 }}>
            <Text variant="caption" color={colors.accent}>
              Your circle
            </Text>
            <Text variant="display">The people who get {childName}’s updates</Text>
          </Rise>

          <Rise index={1}>
            <Card style={{ gap: space.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="bodyBold">
                  {readers.length} {readers.length === 1 ? 'person' : 'people'}
                </Text>
                <Text variant="small" color={colors.inkMuted}>
                  {verified} verified
                </Text>
              </View>

              {readers.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: space.lg, gap: space.sm }}>
                  <Text style={{ fontSize: 36 }}>👵👴</Text>
                  <Text variant="body" align="center" color={colors.inkMuted}>
                    Nobody yet. Start with the grandparents, they’ve been waiting.
                  </Text>
                </View>
              ) : (
                readers.map((r) => (
                  <ReaderRow
                    key={r.id}
                    reader={r}
                    onRemove={() => removeReader(r.id)}
                    onInvite={() => markInvited(r.id)}
                  />
                ))
              )}

              <Button label="Add someone" onPress={() => router.push('/add-reader')} />
            </Card>
          </Rise>

          <Rise index={2}>
            <Card style={{ gap: space.sm, backgroundColor: 'rgba(255,255,255,0.8)' }}>
              <Text variant="bodyBold">How invites work</Text>
              <Text variant="small" color={colors.inkMuted}>
                A text invite is a personal link that only works once, so opening it welcomes them straight in. Email
                invites ask them to confirm their mobile with a one-time code. Either way, that device can then open your
                photos. Updates arrive by email, or by text if they haven’t
                added an email yet. A new phone means a new code, and you can remove anyone at any time.
              </Text>
            </Card>
          </Rise>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { paddingHorizontal: space.gutter, gap: space.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
});
