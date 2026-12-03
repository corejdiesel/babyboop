import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ribbon } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Length of an "M x y C ..." path (only M and C are used here), by sampling each cubic. */
function pathLength(d: string): number {
  const n = d.replace(/[MC,]/g, ' ').trim().split(/\s+/).map(Number);
  let [x, y] = [n[0], n[1]];
  let len = 0;
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
    let [px, py] = [x, y];
    for (let t = 1; t <= 24; t++) {
      const u = t / 24;
      const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, e = u ** 3;
      const qx = a * x + b * x1 + c * x2 + e * x3;
      const qy = a * y + b * y1 + c * y2 + e * y3;
      len += Math.hypot(qx - px, qy - py);
      [px, py] = [qx, qy];
    }
    [x, y] = [x3, y3];
  }
  return Math.ceil(len) + 4;
}

type Stroke = { d: string; color: string; width: number; delay: number; duration: number };

// Portrait (phone) composition: three ribbons sweeping in from the edges and
// looping through the top half, leaving calm white space below for content.
const PORTRAIT: { viewBox: string; strokes: Stroke[] } = {
  viewBox: '0 0 400 860',
  strokes: [
    {
      d: 'M-60 120 C 80 40, 200 260, 120 330 C 40 400, 10 250, 140 200 C 270 150, 360 300, 470 210',
      color: ribbon.blue,
      width: 46,
      delay: 0,
      duration: 1900,
    },
    {
      d: 'M460 60 C 320 120, 330 260, 230 280 C 120 300, 150 150, 250 160 C 360 170, 330 420, 160 470 C 40 505, -20 440, -70 470',
      color: ribbon.pink,
      width: 40,
      delay: 250,
      duration: 2100,
    },
    {
      d: 'M-50 380 C 60 330, 120 430, 230 400 C 330 372, 330 300, 290 290 C 240 280, 230 360, 300 420 C 360 470, 420 450, 470 430',
      color: ribbon.rose,
      width: 30,
      delay: 500,
      duration: 1800,
    },
  ],
};

// Landscape (desktop) composition: ribbons cross the whole page behind the hero.
const LANDSCAPE: { viewBox: string; strokes: Stroke[] } = {
  viewBox: '0 0 1440 900',
  strokes: [
    {
      d: 'M-80 640 C 180 520, 300 760, 520 640 C 700 540, 600 360, 760 330 C 920 300, 980 520, 1120 470 C 1260 420, 1300 220, 1530 260',
      color: ribbon.blue,
      width: 70,
      delay: 0,
      duration: 2200,
    },
    {
      d: 'M1530 720 C 1280 820, 1180 600, 1040 640 C 880 690, 900 860, 760 820 C 640 785, 700 620, 820 600 C 960 580, 980 760, 1160 760',
      color: ribbon.pink,
      width: 60,
      delay: 300,
      duration: 2300,
    },
    {
      d: 'M-80 220 C 120 140, 240 300, 380 240 C 500 190, 470 90, 400 100 C 330 110, 360 260, 520 260 C 640 260, 700 160, 820 120',
      color: ribbon.rose,
      width: 42,
      delay: 600,
      duration: 2000,
    },
  ],
};

/**
 * Threads-launch style ribbons: thick pastel strokes that draw themselves
 * across a white page, then breathe very gently. Each stroke's dash is its measured
 * length, so it animates from hidden to fully drawn. Honours reduce motion.
 */
export function Ribbons({ opacity = 1, compact = false }: { opacity?: number; compact?: boolean }) {
  const { width, height } = useWindowDimensions();
  const set = width > height * 1.1 ? LANDSCAPE : PORTRAIT;
  const reduce = useReducedMotion();
  const breathe = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    breathe.set(withDelay(2600, withRepeat(withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [breathe, reduce]);

  const float = useAnimatedStyle(() => ({
    transform: [{ translateY: breathe.value * -10 }, { rotate: `${breathe.value * 0.6}deg` }],
  }));

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }, compact && { height: Math.min(height * 0.45, 380) }]}>
      <Animated.View style={[StyleSheet.absoluteFill, float]}>
        <Svg width="100%" height="100%" viewBox={set.viewBox} preserveAspectRatio="xMidYMid slice">
          {set.strokes.map((s, i) => (
            <DrawnPath key={`${set.viewBox}-${i}`} stroke={s} instant={reduce} />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}

function DrawnPath({ stroke, instant }: { stroke: Stroke; instant: boolean }) {
  const progress = useSharedValue(instant ? 1 : 0);
  useEffect(() => {
    if (instant) return;
    progress.set(
      withDelay(stroke.delay, withTiming(1, { duration: stroke.duration, easing: Easing.bezier(0.65, 0, 0.35, 1) })),
    );
  }, [instant, progress, stroke.delay, stroke.duration]);

  const len = pathLength(stroke.d);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - progress.value) }));

  return (
    <AnimatedPath
      d={stroke.d}
      stroke={stroke.color}
      strokeWidth={stroke.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeDasharray={[len, len]}
      animatedProps={animatedProps}
    />
  );
}
