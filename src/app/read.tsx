import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IssueView } from '@/components/IssueView';
import { router } from 'expo-router';

import { Logo, PressableScale, Rise, Text } from '@/components/ui';
import { colors, radii, space } from '@/theme/tokens';

/** What a verified reader (e.g. Grandma) sees after tapping through from the email. */
export default function Read() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceSoft }}>
      <View style={[styles.bar, { paddingTop: insets.top + space.md }]}>
        <Logo size={20} mark={false} />
        <PressableScale onPress={() => router.push('/library')} style={styles.me}>
          <Text variant="small" style={{ fontFamily: 'Nunito_700Bold' }}>
            Library
          </Text>
        </PressableScale>
        <View style={styles.me}>
          <Text variant="small" style={{ fontFamily: 'Nunito_700Bold' }}>
            Grandma Sue
          </Text>
          <Text variant="small" color={colors.success}>
            ✓ verified
          </Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.md, paddingBottom: insets.bottom + space.xxl }}>
        <Rise index={0} style={{ width: '100%', maxWidth: 600, alignSelf: 'center' }}>
          <IssueView mode="reader" as="Grandma Sue" />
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
  me: { flexDirection: 'row', gap: 6, backgroundColor: colors.surfaceSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6 },
});
