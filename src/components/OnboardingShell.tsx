import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SiteFrame, useWide } from './SiteFrame';
import { Sticker } from './Stickers';
import { Card, Logo, PressableScale, Rise, Steps, Text } from './ui';
import { colors, fonts, radii, space } from '@/theme/tokens';

const STEP_NAMES = ['Your little one', 'Your circle', 'Send day'];

/**
 * Onboarding frame. Phones: swirl takeover with one white card. Desktop: a
 * proper two-column page, with progress and reassurance on the left and the
 * form card centred on the right.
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
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/welcome'));

  const card = (
    <Card style={{ gap: space.xl }}>
      <View style={{ gap: space.sm }}>
        {!wide ? <Steps step={step} total={total} /> : null}
        <Text variant="display" style={{ marginTop: wide ? 0 : space.sm }}>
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
  );

  if (wide) {
    return (
      <SiteFrame ribbons={0.45}>
        <View style={styles.wideRow}>
          <View style={styles.rail}>
            <PressableScale onPress={back} style={styles.backWide} accessibilityRole="button">
              <Text variant="bodyBold">‹  Back</Text>
            </PressableScale>
            <Text style={styles.railTitle}>
              Let’s set up your{'\n'}
              <Text style={[styles.railTitle, { fontFamily: fonts.displayItalic, color: colors.accent }]}>
                little newsletter.
              </Text>
            </Text>
            <View style={{ gap: space.md }}>
              {STEP_NAMES.map((n, i) => {
                const state = i + 1 < step ? 'done' : i + 1 === step ? 'now' : 'next';
                return (
                  <View key={n} style={styles.stepRow}>
                    <View
                      style={[
                        styles.stepDot,
                        state === 'done' && { backgroundColor: colors.ink },
                        state === 'now' && { backgroundColor: colors.accent },
                      ]}>
                      <Text variant="bodyBold" color={state === 'next' ? colors.inkMuted : colors.onInk} style={{ fontSize: 13 }}>
                        {state === 'done' ? '✓' : i + 1}
                      </Text>
                    </View>
                    <Text variant="lead" color={state === 'next' ? colors.inkMuted : colors.ink} style={{ fontFamily: fonts.bodyBold }}>
                      {n}
                    </Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.quote}>
              <Text variant="body" style={{ fontFamily: fonts.displayLight, fontSize: 17, lineHeight: 25 }}>
                Skip anything you like and come back to it later. Nothing is ever sent until you say so.
              </Text>
              <Text variant="small" color={colors.inkMuted}>
                Built for tired parents, not perfect ones.
              </Text>
              <Sticker shape="heart" color={colors.accent} size={34} style={{ top: -14, right: -10 }} rotate={14} />
            </View>
          </View>
          <ScrollView
            style={{ flex: 1, maxWidth: 520 }}
            contentContainerStyle={styles.wideScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <Rise index={0}>{card}</Rise>
          </ScrollView>
        </View>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame ribbons={0.35}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
          <PressableScale onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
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
          <Rise index={0}>{card}</Rise>
        </ScrollView>
      </KeyboardAvoidingView>
    </SiteFrame>
  );
}

const styles = StyleSheet.create({
  wideRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 72,
    paddingHorizontal: 64,
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    minHeight: 0,
  },
  rail: { flex: 1, maxWidth: 460, gap: space.xxl, justifyContent: 'center', paddingBottom: space.xxl },
  railTitle: { fontFamily: fonts.display, fontSize: 48, lineHeight: 54, letterSpacing: -1.2, color: colors.ink },
  backWide: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quote: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.lg,
    padding: space.xl,
    gap: space.sm,
    borderWidth: 1,
    borderColor: colors.pink,
  },
  wideScroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.xl },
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
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
});
