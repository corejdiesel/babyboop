import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IssueView } from '@/components/IssueView';
import { PressableScale, Text } from '@/components/ui';
import { monthName } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, space } from '@/theme/tokens';

/**
 * Mock of the email as Grandma sees it in her mail app. Photos are blurred
 * previews; tapping through goes to sign-in and verification.
 */
export default function Email() {
  const insets = useSafeAreaInsets();
  const { children, parentName } = useStore();
  const name = children[0]?.name ?? 'Ava';
  return (
    <View style={{ flex: 1, backgroundColor: '#F2F2F4' }}>
      <View style={[styles.chrome, { paddingTop: insets.top + space.sm }]}>
        <Text variant="bodyBold" color="#2F7BF6">
          ‹ Inbox
        </Text>
        <Text variant="small" color={colors.inkMuted}>
          Mail
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space.xxl }}>
        <View style={styles.head}>
          <Text style={{ fontSize: 21, fontFamily: 'HankenGrotesk_600SemiBold', color: colors.ink }}>
            {name}’s {monthName(new Date())} 💌
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md }}>
            <View style={styles.avatar}>
              <Text variant="bodyBold" color={colors.onInk}>
                B
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="bodyBold">{parentName || 'Alison'} via Baby Boop</Text>
              <Text variant="small" color={colors.inkMuted}>
                To: Sue · 1 Dec at 08:00
              </Text>
            </View>
          </View>
        </View>
        <PressableScale onPress={() => router.push('/join')} scaleTo={0.99} style={{ padding: space.md }}>
          <IssueView mode="email" />
        </PressableScale>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chrome: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.gutter, paddingBottom: space.sm, backgroundColor: '#F2F2F4' },
  head: { backgroundColor: '#fff', padding: space.gutter, borderBottomWidth: 1, borderBottomColor: colors.hairline },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
});
