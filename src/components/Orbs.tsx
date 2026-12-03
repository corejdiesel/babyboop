import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { palette } from '@/theme/tokens';

/**
 * "Soft glow" atmosphere: a few large, blurred orbs of pink, butter and baby
 * blue resting on the white canvas and drifting very slowly. Each orb is an
 * SVG radial gradient with a pale core (no blur filters), so it stays smooth
 * and cheap on iOS, Android and web. Honours "reduce motion".
 *
 * - `hero`: big, saturated orbs for welcome, landing and empty states.
 * - `calm`: lighter orbs gathered at the top for every in-app screen.
 */
type Orb = {
  /** gradient stops from core to rim */
  core: string;
  mid: string;
  rim: string;
  /** diameter as a fraction of the screen's shorter side */
  size: number;
  /** centre as a fraction of width / height */
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  period: number;
  delay: number;
};

const HERO: Orb[] = [
  { core: '#FFFFFF', mid: palette.pink, rim: palette.pinkDeep, size: 1.05, x: 0.9, y: 0.12, driftX: -0.06, driftY: 0.05, period: 14, delay: 0 },
  { core: '#FFFFFF', mid: palette.blue, rim: palette.blueDeep, size: 0.75, x: 0.02, y: 0.3, driftX: 0.07, driftY: -0.04, period: 16, delay: 600 },
  { core: '#FFFFFF', mid: palette.yellow, rim: palette.yellowDeep, size: 0.6, x: 0.62, y: 0.62, driftX: -0.05, driftY: 0.06, period: 12, delay: 300 },
];

const CALM: Orb[] = [
  { core: '#FFFFFF', mid: palette.pinkSoft, rim: palette.pink, size: 0.95, x: 0.95, y: 0.0, driftX: -0.05, driftY: 0.03, period: 16, delay: 0 },
  { core: '#FFFFFF', mid: palette.blueSoft, rim: palette.blue, size: 0.7, x: 0.0, y: 0.06, driftX: 0.05, driftY: 0.03, period: 18, delay: 500 },
  { core: '#FFFFFF', mid: palette.yellowSoft, rim: palette.yellow, size: 0.45, x: 0.55, y: 0.12, driftX: -0.04, driftY: 0.03, period: 13, delay: 250 },
];

export function Orbs({ variant = 'calm', opacity = 1 }: { variant?: 'hero' | 'calm'; opacity?: number }) {
  const { width, height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const orbs = variant === 'hero' ? HERO : CALM;
  // Cap on wide screens so desktop gets distinct pools of colour, not a wash.
  const base = Math.min(Math.max(Math.min(width, height), 360), 760);
  return (
    <View style={[StyleSheet.absoluteFill, { opacity, overflow: 'hidden' }]} pointerEvents="none">
      {orbs.map((o, i) => (
        <DriftingOrb key={`${variant}${i}`} id={`orb-${variant}-${i}`} orb={o} width={width} height={height} base={base} still={reduce} />
      ))}
    </View>
  );
}

function DriftingOrb({
  orb,
  id,
  width,
  height,
  base,
  still,
}: {
  orb: Orb;
  id: string;
  width: number;
  height: number;
  base: number;
  still: boolean;
}) {
  const t = useSharedValue(0);
  const size = orb.size * base;

  useEffect(() => {
    if (still) return;
    t.set(withDelay(orb.delay, withRepeat(withTiming(1, { duration: orb.period * 1000, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [orb.delay, orb.period, still, t]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: t.value * orb.driftX * width },
      { translateY: t.value * orb.driftY * height },
      { scale: 1 + t.value * 0.06 },
    ],
  }));

  return (
    <Animated.View
      style={[{ position: 'absolute', width: size, height: size, left: orb.x * width - size / 2, top: orb.y * height - size / 2 }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%" fx="42%" fy="38%">
            <Stop offset="0%" stopColor={orb.core} stopOpacity={0.95} />
            <Stop offset="22%" stopColor={orb.mid} stopOpacity={0.9} />
            <Stop offset="62%" stopColor={orb.rim} stopOpacity={0.55} />
            <Stop offset="100%" stopColor={orb.rim} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** A small glowing orb, used as the "listening / working" indicator. */
export function GlowDot({ size = 18, color = palette.pink, rim = palette.pinkDeep }: { size?: number; color?: string; rim?: string }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [p, reduce]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: 0.9 + p.value * 0.15 }], opacity: 0.8 + p.value * 0.2 }));
  return (
    <Animated.View style={[{ width: size, height: size }, a]}>
      <Svg width={size} height={size} viewBox="0 0 20 20">
        <Defs>
          <RadialGradient id="glowdot" cx="42%" cy="38%" r="60%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="45%" stopColor={color} />
            <Stop offset="100%" stopColor={rim} stopOpacity={0.6} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="20" height="20" rx="10" fill="url(#glowdot)" />
      </Svg>
    </Animated.View>
  );
}
