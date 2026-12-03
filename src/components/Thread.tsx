/**
 * The thread: Baby Boop's line language. One continuous rounded line that
 * draws itself in, like a ribbon through time (or a cord). The logo mark and
 * every icon are drawn with it, so the brand reads as one hand.
 */
import { useEffect, useId } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, palette } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Icon paths on a 24px grid. Long enough to draw, short enough to read at 20px. */
export const ICON_PATHS = {
  month: 'M3.5 8.5 C3.5 6.6 4.6 5.5 6.5 5.5 L17.5 5.5 C19.4 5.5 20.5 6.6 20.5 8.5 L20.5 15.5 C20.5 17.4 19.4 18.5 17.5 18.5 L6.5 18.5 C4.6 18.5 3.5 17.4 3.5 15.5 L3.5 9 C6 10.8 8 12.2 9.6 12.8 C11.2 13.4 14 13 14 10.8 C14 8.6 10.6 8.6 10.4 10.8 C10.2 12.8 13 13.4 14.6 12.8 C16.4 12.1 18.4 10.6 20.5 9',
  albums: 'M8 3.5 L17 3.5 C19.2 3.5 20.5 4.8 20.5 7 L20.5 15 C20.5 16.4 19.8 17.2 18.6 17.4 M5.8 7 L14.2 7 C16 7 17 8 17 9.8 L17 18.2 C17 20 16 21 14.2 21 L5.8 21 C4 21 3 20 3 18.2 L3 9.8 C3 8 4 7 5.8 7 M5 18.6 C6.6 16.4 7.6 14.4 9.6 14.4 C11.6 14.4 11.8 17.2 10 17.2 C8.2 17.2 9.2 13.8 12 13.6 C13.4 13.5 14.4 14.6 15 15.4',
  circle: 'M12 19.5 C6.3 15.8 3.5 12.5 3.5 9 C3.5 6.4 5.4 4.6 7.7 4.6 C9.6 4.6 11.1 5.8 12 7.6 C13 9.2 14.6 11.8 12 11.8 C9.4 11.8 11 9.2 12 7.6 C12.9 5.8 14.4 4.6 16.3 4.6 C18.6 4.6 20.5 6.4 20.5 9 C20.5 12.5 17.7 15.8 12 19.5',
  capsule: 'M12 12 C10 9 8.6 8 6.8 8 C4.8 8 3.5 9.8 3.5 12 C3.5 14.2 4.8 16 6.8 16 C8.6 16 10 15 12 12 C14 9 15.4 8 17.2 8 C19.2 8 20.5 9.8 20.5 12 C20.5 14.2 19.2 16 17.2 16 C15.4 16 14 15 12 12',
  mic: 'M12 14.5 C10.3 14.5 9 13.2 9 11.5 L9 6 C9 4.3 10.3 3 12 3 C13.7 3 15 4.3 15 6 L15 11.5 C15 13.2 13.7 14.5 12 14.5 M5.5 11 C5.5 14.8 8.4 17.6 12 17.6 C15.6 17.6 18.5 14.8 18.5 11 M12 17.6 L12 19 C12 21.6 8.8 21.8 8.8 20.2 C8.8 18.6 11 18.8 12 20.2 C12.8 21.2 14 21.4 16.5 21.4',
  camera: 'M4 9 C4 7.6 4.9 6.7 6.3 6.7 L8 6.7 L9.4 4.6 L14.6 4.6 L16 6.7 L17.7 6.7 C19.1 6.7 20 7.6 20 9 L20 16.6 C20 18 19.1 19 17.7 19 L6.3 19 C4.9 19 4 18 4 16.6 Z M12 9.4 C14.2 9.4 15.8 11 15.8 13 C15.8 15 14.2 16.6 12 16.6 C9.8 16.6 8.2 15 8.2 13 C8.2 11 9.8 9.4 12 9.4 C13.6 9.4 14.2 11 13.4 12 C12.6 13 11.2 12.4 11.2 11.4',
  sound: 'M2.5 12 L4.5 12 C5.5 12 6 11 6.5 9.5 C7.2 7.4 8 5 9 5 C10.5 5 10.5 19 12 19 C13.3 19 13.4 9 14.6 9 C15.6 9 15.7 13.5 16.7 13.5 C17.6 13.5 17.6 10.2 19.2 10.2 C20.8 10.2 21 12.4 19.6 12.6 C18.4 12.8 18.3 11 21.5 11',
  video: 'M13.5 12 L13.5 16 C13.5 17.4 12.6 18.3 11.2 18.3 L5 18.3 C3.6 18.3 2.8 17.4 2.8 16 L2.8 8 C2.8 6.6 3.6 5.7 5 5.7 L11.2 5.7 C12.6 5.7 13.5 6.6 13.5 8 L13.5 12 C13.5 14.6 16.8 14.6 16.8 12 C16.8 9.4 13.5 9.4 13.5 12 M16.8 12 L21.2 8.4 L21.2 15.6 Z',
  lock: 'M6.5 11 L17.5 11 C18.8 11 19.5 11.7 19.5 13 L19.5 19 C19.5 20.3 18.8 21 17.5 21 L6.5 21 C5.2 21 4.5 20.3 4.5 19 L4.5 13 C4.5 11.7 5.2 11 6.5 11 L8 11 L8 7.5 C8 5.2 9.8 3.5 12 3.5 C14.2 3.5 16 5.2 16 7.5 L16 11 M12 18.6 L12 16.4 C10.7 16.4 10.5 14.4 12 14.4 C13.5 14.4 13.3 16.4 12 16.4',
  plus: 'M12 20 L12 12.2 C12 9.2 16 9.2 16 12 C16 14.8 12 14.8 12 11.8 L12 4 M4 12 L12 12 M16 12 L20 12',
} as const;

export type IconName = keyof typeof ICON_PATHS;

/** A thick thread icon: one stroke that loops once, and draws itself in. */
export function ThreadIcon({
  name,
  size = 22,
  color = colors.ink,
  weight = 2.3,
  delay = 0,
  draw = true,
}: {
  name: IconName;
  size?: number;
  color?: string;
  weight?: number;
  delay?: number;
  draw?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <DrawPath d={ICON_PATHS[name]} color={color} width={weight} length={220} delay={delay} duration={900} draw={draw} />
    </Svg>
  );
}

/**
 * Logo mark: a single thick ink thread that loops once (a little life, one
 * loop at a time). "Soft glow" direction: one simple dark mark, which sits on
 * a glowing pink tile for the app icon.
 */
const MARK = 'M6 46 C18 46 28 42 33 32 C38 22 31 12 24 17 C17 22 24 36 38 40 C47 43 54 39 58 32';

export function ThreadMark({ size = 28, draw = true, color = colors.ink, weight = 6.5 }: { size?: number; draw?: boolean; color?: string; weight?: number }) {
  return (
    <Svg width={size * 1.36} height={size} viewBox="2 8 60 44">
      <DrawPath d={MARK} color={color} width={weight} length={150} delay={0} duration={900} draw={draw} />
    </Svg>
  );
}

/**
 * The logo itself: the ink thread loop sitting on a soft glowing tile, the same
 * as the app icon. Pink by default; butter and baby blue for variety.
 */
const TILE_GLOW = {
  pink: [palette.pinkSoft, palette.pink, palette.pinkDeep],
  butter: [palette.yellowSoft, palette.yellow, palette.yellowDeep],
  blue: [palette.blueSoft, palette.blue, palette.blueDeep],
} as const;

export function LogoTile({ size = 40, tone = 'pink', draw = true }: { size?: number; tone?: keyof typeof TILE_GLOW; draw?: boolean }) {
  const id = `tile${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [soft, mid, deep] = TILE_GLOW[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="34%" r="78%" fx="50%" fy="34%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="25%" stopColor={soft} />
            <Stop offset="62%" stopColor={mid} />
            <Stop offset="100%" stopColor={deep} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
      </Svg>
      {/* Wrapped so it paints above the absolutely placed glow on web. */}
      <View>
        <ThreadMark size={size * 0.42} draw={draw} weight={size < 36 ? 7.5 : 6.5} />
      </View>
    </View>
  );
}

function DrawPath({
  d,
  color,
  width,
  length,
  delay,
  duration,
  draw,
  translate,
}: {
  d: string;
  color: string;
  width: number;
  length: number;
  delay: number;
  duration: number;
  draw: boolean;
  translate?: [number, number];
}) {
  const reduce = useReducedMotion();
  const instant = !draw || reduce;
  const p = useSharedValue(instant ? 1 : 0);
  useEffect(() => {
    if (instant) return;
    p.set(withDelay(delay, withTiming(1, { duration, easing: Easing.bezier(0.65, 0, 0.35, 1) })));
  }, [instant, p, delay, duration]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - p.value) }));
  return (
    <AnimatedPath
      d={d}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeDasharray={[length, length]}
      transform={translate ? `translate(${translate[0]} ${translate[1]})` : undefined}
      animatedProps={props}
    />
  );
}
