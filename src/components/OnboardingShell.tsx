import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwirlBackground } from './SwirlBackground';
import { Card, Logo, PressableScale, Rise, Steps, Text } from './ui';
import { colors, space } from '@/theme/tokens';

/**
 * Onboarding frame: the swirl keeps taking over the screen while a single
 * white card carries the step. Same shape as getsorted's OnboardingShell
 * (progress + title + subtitle + content) restyled for Baby Boop.
 */
export function OnboardingShell({
  step,
  total,
  title,
  subtitle,
  children,
  footer,
}: {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <SwirlBackground intensity={0.85} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
          <PressableScale
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={styles.back}>
            <Text variant="title" style={{ marginTop: -3 }}>
              ‹
            </Text>
          </PressableScale>
          <Logo size={22} />
          <View style={{ width: 40, alignItems: 'flex-end' }}>
            <Text variant="small" color={colors.inkMuted}>
              {step}/{total}
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + space.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Rise index={0}>
            <Card style={{ gap: space.xl }}>
              <View style={{ gap: space.sm }}>
                <Steps step={step} total={total} />
                <Text variant="display" style={{ marginTop: space.sm }}>
                  {title}
                </Text>
                {subtitle ? (
                  <Text variant="body" color={colors.inkMuted}>
                    {subtitle}
                  </Text>
                ) : null}
              </View>
              {children}
              <View style={{ gap: space.sm }}>{footer}</View>
            </Card>
          </Rise>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.gutter,
    paddingBottom: space.md,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: space.lg,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
});
