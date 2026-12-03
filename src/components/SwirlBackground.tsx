import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { palette } from '@/theme/tokens';

type Blob = {
  color: string;
  /** size as a fraction of the larger screen dimension */
  size: number;
  /** start position as a fraction of width/height (centre of blob) */
  x: number;
  y: number;
  /** drift distance as a fraction of the screen */
  driftX: number;
  driftY: number;
  /** seconds for one half-loop */
  period: number;
  delay: number;
};

const BLOBS: Blob[] = [
  { color: palette.pinkDeep, size: 1.0, x: 0.1, y: 0.15, driftX: 0.3, driftY: 0.25, period: 11, delay: 0 },
  { color: palette.blueDeep, size: 1.05, x: 0.92, y: 0.2, driftX: -0.35, driftY: 0.3, period: 13, delay: 800 },
  { color: palette.yellowDeep, size: 0.95, x: 0.55, y: 0.95, driftX: -0.3, driftY: -0.35, period: 12, delay: 400 },
  { color: palette.pink, size: 0.85, x: 0.95, y: 0.85, driftX: -0.3, driftY: -0.3, period: 9, delay: 1200 },
  { color: palette.blue, size: 0.85, x: 0.05, y: 0.8, driftX: 0.35, driftY: -0.25, period: 10, delay: 600 },
  { color: palette.yellow, size: 0.7, x: 0.5, y: 0.4, driftX: 0.25, driftY: 0.3, period: 15, delay: 200 },
  { color: palette.pinkDeep, size: 0.55, x: 0.7, y: 0.55, driftX: -0.3, driftY: 0.2, period: 8, delay: 900 },
  { color: palette.blueDeep, size: 0.5, x: 0.3, y: 0.5, driftX: 0.3, driftY: -0.25, period: 9.5, delay: 300 },
];

/**
 * The full-screen "takeover" swirl: soft radial blobs of baby pink, blue and
 * butter yellow drifting and slowly rotating as one, like ink in milk. Blobs
 * are SVG radial gradients (not blur filters) so they stay smooth and cheap on
 * iOS, Android and web alike. Honours the OS "reduce motion" setting.
 *
 * `intensity` lets inner screens use a calmer, lighter version.
 */
export function SwirlBackground({ intensity = 1 }: { intensity?: number }) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const spin = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    spin.set(withRepeat(withTiming(1, { duration: 60000, easing: Easing.linear }), -1, false));
  }, [reduceMotion, spin]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }, { scale: 1.35 }],
  }));

  // Blobs scale off the shorter side so wide desktop screens still get
  // distinct pools of colour instead of one washed-out wash.
  const base = Math.max(Math.min(width, height) * 1.15, 420);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#FFE6F0', '#E6F3FF', '#FFF6D6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, spinStyle, { opacity: intensity }]}>
        {BLOBS.map((b, i) => (
          <DriftingBlob
            key={i}
            blob={b}
            id={`blob${i}`}
            width={width}
            height={height}
            base={base}
            still={reduceMotion}
          />
        ))}
      </Animated.View>
      
    </View>
  );
}

function DriftingBlob({
  blob,
  id,
  width,
  height,
  base,
  still,
}: {
  blob: Blob;
  id: string;
  width: number;
  height: number;
  base: number;
  still: boolean;
}) {
  const t = useSharedValue(0);
  const size = blob.size * base;

  useEffect(() => {
    if (still) return;
    const start = setTimeout(() => {
      t.set(withRepeat(
        withTiming(1, { duration: blob.period * 1000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ));
    }, blob.delay);
    return () => clearTimeout(start);
  }, [blob.delay, blob.period, still, t]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: t.value * blob.driftX * width },
      { translateY: t.value * blob.driftY * height },
      { scale: 1 + t.value * 0.18 },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          left: blob.x * width - size / 2,
          top: blob.y * height - size / 2,
        },
        style,
      ]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={blob.color} stopOpacity={1} />
            <Stop offset="40%" stopColor={blob.color} stopOpacity={0.75} />
            <Stop offset="100%" stopColor={blob.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}
