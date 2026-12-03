import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IssueView } from '@/components/IssueView';
import { router } from 'expo-router';

import { Logo, PressableScale, Rise, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/** What a verified reader (e.g. Grandma) sees after tapping through from the email. */
export default function Read() {
  const insets = useSafeAreaInsets();
  const name = useStore((st) => st.children[0]?.name) ?? 'Ava';
  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceSoft }}>
      <View style={[styles.bar, { paddingTop: insets.top + space.md }]}>
        <Logo size={20} mark={false} />
        <PressableScale onPress={() => router.push('/library')} style={styles.me}>
          <Text variant="small" style={{ fontFamily: 'HankenGrotesk_500Medium' }}>
            Library
          </Text>
        </PressableScale>
        <View style={styles.me}>
          <Text variant="small" style={{ fontFamily: 'HankenGrotesk_500Medium' }}>
            Grandma Sue
          </Text>
          <Text variant="small" color={colors.success}>
            ✓ verified
          </Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.md, paddingBottom: insets.bottom + space.xxl }}>
        <Rise index={0} style={{ width: '100%', maxWidth: 600, alignSelf: 'center', gap: space.md }}>
          <IssueView mode="reader" as="Grandma Sue" />
          <View style={styles.extras}>
            <Text variant="caption" color={colors.inkMuted}>
              For the family
            </Text>
            {[
              { t: 'Get it posted', s: 'A printed issue through your letterbox each month', to: '/post' },
              { t: `Sponsor ${name}’s newsletter`, s: 'Keep every photo open for everyone', to: '/sponsor?as=Grandma%20Sue' },
              { t: 'Give a gift', s: 'A year of Pro, the book, or chip in together', to: '/gift' },
            ].map((x) => (
              <PressableScale key={x.t} onPress={() => router.push(x.to as never)} style={styles.extra} scaleTo={0.99} accessibilityRole="link">
                <View style={{ flex: 1 }}>
                  <Text variant="bodyBold">{x.t}</Text>
                  <Text variant="small" color={colors.inkMuted}>
                    {x.s}
                  </Text>
                </View>
                <Text color={colors.inkFaint}>›</Text>
              </PressableScale>
            ))}
          </View>
        </Rise>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.gutter,
    paddingBottom: space.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  extras: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.lg, gap: space.sm, borderWidth: 1, borderColor: colors.hairline },
  extra: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  me: { flexDirection: 'row', gap: 6, backgroundColor: colors.surfaceSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6 },
});
