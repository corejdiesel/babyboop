/**
 * Baby Boop UI kit: the handful of primitives every screen is built from.
 * Mirrors getsorted's approach (a small token-styled kit instead of bespoke
 * styling per screen) so the app stays consistent as it grows.
 */
import * as Haptics from 'expo-haptics';
import { type IconName, ThreadIcon, ThreadMark } from './Thread';
import { forwardRef, type ReactNode, useEffect } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors, fonts, motion, radii, shadow, space, type } from '@/theme/tokens';

/* ───────────────────────── haptics ───────────────────────── */

export const haptic = {
  tap: () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  boop: () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  success: () => {
    if (Platform.OS !== 'web')
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
};

/* ───────────────────────── text ───────────────────────── */

type Variant = keyof typeof type;

export function Text({
  variant = 'body',
  color = colors.ink,
  align,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string; align?: TextStyle['textAlign'] }) {
  return <RNText {...rest} style={[type[variant], { color, textAlign: align }, style]} />;
}

/* ───────────────────────── entrance ───────────────────────── */

/**
 * Staggered rise-in, the cheap premium cue from getsorted's <Stagger>:
 * pass `index` to cascade siblings by `motion.stagger` ms.
 */
export function Rise({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  // Driven by a shared value rather than a layout `entering` animation: on web
  // layout animations can briefly take siblings out of flow and overlap them.
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    p.set(withDelay(80 + index * motion.stagger, withTiming(1, { duration: motion.enter, easing: Easing.bezier(...motion.rise) })));
  }, [p, index, reduce]);
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * 14 }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/* ───────────────────────── pressable with spring ───────────────────────── */

export function PressableScale({
  children,
  style,
  scaleTo = 0.96,
  onPress,
  ...rest
}: PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; children: ReactNode }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        s.set(withSpring(scaleTo, motion.press));
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.set(withSpring(1, motion.spring));
        rest.onPressOut?.(e);
      }}
      onPress={(e) => {
        haptic.tap();
        onPress?.(e);
      }}>
      <Animated.View style={[a, style]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ───────────────────────── buttons ───────────────────────── */

type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'pink';

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  icon,
  style,
  small,
}: {
  label: string;
  onPress?: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const bg =
    kind === 'primary'
      ? colors.ink
      : kind === 'pink'
        ? colors.pink
        : kind === 'secondary'
          ? colors.surface
          : 'transparent';
  const fg = kind === 'primary' ? colors.onInk : colors.ink;
  return (
    <PressableScale
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        kind === 'secondary' && styles.buttonOutline,
        style,
      ]}>
      {icon}
      <Text variant="bodyBold" color={fg} style={small ? { fontSize: 14 } : { fontSize: 16 }}>
        {label}
      </Text>
    </PressableScale>
  );
}

/**
 * The "boop" button: a round pink button that bounces with an overshoot spring
 * and a medium haptic on every press. Used for "add a moment".
 */
export function BoopButton({ onPress, children, size = 64 }: { onPress: () => void; children: ReactNode; size?: number }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add a moment"
      onPress={() => {
        haptic.boop();
        s.set(withSequence(
          withTiming(0.82, { duration: 90 }),
          withSpring(1.08, { damping: 6, stiffness: 300 }),
          withSpring(1, motion.spring),
        ));
        setTimeout(onPress, 140);
      }}>
      <Animated.View
        style={[
          a,
          shadow,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.pinkDeep,
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/* ───────────────────────── card ───────────────────────── */

export function Card({
  children,
  style,
  padded = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  return <View style={[styles.card, shadow, padded && { padding: space.xl }, style]}>{children}</View>;
}

/* ───────────────────────── inputs ───────────────────────── */

export const Field = forwardRef<TextInputInstance, TextInputProps & { label?: string; hint?: string }>(
  function Field({ label, hint, style, ...rest }, ref) {
    return (
      <View style={{ gap: 6 }}>
        {label ? (
          <Text variant="caption" color={colors.inkMuted}>
            {label}
          </Text>
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.inkFaint}
          {...rest}
          style={[styles.input, rest.multiline && styles.inputMulti, style]}
        />
        {hint ? (
          <Text variant="small" color={colors.inkMuted}>
            {hint}
          </Text>
        ) : null}
      </View>
    );
  },
);

export function Chip({
  label,
  selected,
  onPress,
  emoji,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** For people's own content only (an album's emoji). UI uses `icon`. */
  emoji?: string;
  icon?: IconName;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, icon && styles.chipIcon, selected && styles.chipOn]}>
      {icon ? <ThreadIcon name={icon} size={17} color={colors.ink} draw={false} /> : null}
      <Text variant="bodyBold" color={colors.ink} style={{ fontSize: 14 }}>
        {emoji ? `${emoji}  ` : ''}
        {label}
      </Text>
    </PressableScale>
  );
}

export function Pill({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'pink' | 'success' | 'warn' }) {
  const map = {
    neutral: [colors.surfaceSoft, colors.inkMuted],
    pink: [colors.accentSoft, colors.ink],
    success: [colors.successSoft, colors.success],
    warn: [colors.warnSoft, colors.warn],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text variant="caption" color={fg} style={{ fontSize: 10 }}>
        {label}
      </Text>
    </View>
  );
}

/* ───────────────────────── logo ───────────────────────── */

export function Logo({ size = 34, color = colors.ink, mark = true }: { size?: number; color?: string; mark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.18 }} accessibilityRole="header" accessibilityLabel="Baby Boop">
      {mark ? <ThreadMark size={size * 0.95} /> : null}
      {/* Two words with a real gap: tight tracking would otherwise swallow the space. */}
      <View style={{ flexDirection: 'row', gap: size * 0.26 }} accessible={false}>
        <RNText style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.1, color, letterSpacing: -size * 0.03 }}>baby</RNText>
        <RNText style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.1, color, letterSpacing: -size * 0.03 }}>boop</RNText>
      </View>
    </View>
  );
}

/* ───────────────────────── progress dots ───────────────────────── */

export function Steps({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 6,
            width: i + 1 === step ? 22 : 6,
            borderRadius: 3,
            backgroundColor: i + 1 <= step ? colors.ink : colors.hairline,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: radii.pill,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  buttonSmall: { height: 40, paddingHorizontal: space.lg },
  buttonOutline: { borderWidth: 1.5, borderColor: colors.hairline },
  card: {
    backgroundColor: colors.surfaceGlass,
    borderRadius: radii.lg,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(14px)' } as object) : {}),
  },
  input: {
    ...type.lead,
    color: colors.ink,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.md,
    paddingHorizontal: space.lg,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputMulti: { minHeight: 120, textAlignVertical: 'top', paddingTop: 14 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
  },
  chipIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipOn: { backgroundColor: colors.highlight },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
});
