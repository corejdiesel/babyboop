/**
 * The thread: Baby Boop's line language. One continuous rounded line that
 * draws itself in, like a ribbon through time (or a cord). The logo mark and
 * every icon are drawn with it, so the brand reads as one hand.
 */
import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors, ribbon } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Icon paths on a 24px grid. Long enough to draw, short enough to read at 20px. */
export const ICON_PATHS = {
  month: 'M3 7.5 C3 6.1 4.1 5 5.5 5 L18.5 5 C19.9 5 21 6.1 21 7.5 L21 16.5 C21 17.9 19.9 19 18.5 19 L5.5 19 C4.1 19 3 17.9 3 16.5 Z M4 7 C7 9.5 9.5 11.5 12 13 C14.5 11.5 17 9.5 20 7',
  albums: 'M7.5 3.5 L17.5 3.5 C19.4 3.5 20.5 4.6 20.5 6.5 L20.5 16.5 M5.5 7 L14.5 7 C16 7 17 8 17 9.5 L17 18.5 C17 20 16 21 14.5 21 L5.5 21 C4 21 3 20 3 18.5 L3 9.5 C3 8 4 7 5.5 7 Z M3.5 17 C6 14 8 13.5 10 15.5 C11.5 13.5 14 13 16.5 16',
  circle: 'M12 20 C6 16 3 12.5 3 9 C3 6.2 5 4.5 7.5 4.5 C9.5 4.5 11 5.8 12 7.5 C13 5.8 14.5 4.5 16.5 4.5 C19 4.5 21 6.2 21 9 C21 12.5 18 16 12 20 Z',
  capsule: 'M12 3 C12.8 8.5 15.5 11.2 21 12 C15.5 12.8 12.8 15.5 12 21 C11.2 15.5 8.5 12.8 3 12 C8.5 11.2 11.2 8.5 12 3 Z',
  mic: 'M9 6 C9 4.3 10.3 3 12 3 C13.7 3 15 4.3 15 6 L15 11 C15 12.7 13.7 14 12 14 C10.3 14 9 12.7 9 11 Z M5.5 11 C5.5 14.6 8.4 17.5 12 17.5 C15.6 17.5 18.5 14.6 18.5 11 M12 17.5 L12 21',
  camera: 'M4 8.5 C4 7.4 4.9 6.5 6 6.5 L8 6.5 L9.5 4.5 L14.5 4.5 L16 6.5 L18 6.5 C19.1 6.5 20 7.4 20 8.5 L20 17 C20 18.1 19.1 19 18 19 L6 19 C4.9 19 4 18.1 4 17 Z M12 9.5 C14 9.5 15.5 11 15.5 13 C15.5 15 14 16.5 12 16.5 C10 16.5 8.5 15 8.5 13 C8.5 11 10 9.5 12 9.5 Z',
  sound: 'M3 12 L4.5 12 M7 9 L7 15 M10 5 L10 19 M13 8 L13 16 M16 10 L16 14 C16 12 17.5 9.5 19.5 9.5 C21 9.5 21.5 11 20 12 C18.5 13 19 14.5 21 14.5',
  video: 'M3.5 7.5 C3.5 6.4 4.4 5.5 5.5 5.5 L13.5 5.5 C14.6 5.5 15.5 6.4 15.5 7.5 L15.5 16.5 C15.5 17.6 14.6 18.5 13.5 18.5 L5.5 18.5 C4.4 18.5 3.5 17.6 3.5 16.5 Z M15.5 10 L20.5 7 L20.5 17 L15.5 14',
  lock: 'M6.5 11 L17.5 11 C18.6 11 19.5 11.9 19.5 13 L19.5 19 C19.5 20.1 18.6 21 17.5 21 L6.5 21 C5.4 21 4.5 20.1 4.5 19 L4.5 13 C4.5 11.9 5.4 11 6.5 11 Z M8 11 L8 7.5 C8 5.3 9.8 3.5 12 3.5 C14.2 3.5 16 5.3 16 7.5 L16 11',
  plus: 'M12 5 L12 19 M5 12 L19 12',
} as const;

export type IconName = keyof typeof ICON_PATHS;

/** A line icon that draws itself in. */
export function ThreadIcon({
  name,
  size = 22,
  color = colors.ink,
  weight = 1.9,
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
      <DrawPath d={ICON_PATHS[name]} color={color} width={weight} length={120} delay={delay} duration={700} draw={draw} />
    </Svg>
  );
}

/**
 * Logo mark: a single thread that loops once (a little life, one loop at a
 * time) and finishes in a dot. Three strands in the brand colours.
 */
const MARK = 'M3 31 C11 33 17 29 20 22 C23 14 31 10 35 15 C39 20 33 27 27 24 C21 21 22 11 29 7';

export function ThreadMark({ size = 28, draw = true }: { size?: number; draw?: boolean }) {
  return (
    <Svg width={size * 1.2} height={size} viewBox="0 0 42 36">
      <DrawPath d={MARK} color={ribbon.blue} width={7} length={90} translate={[0, 2]} delay={0} duration={900} draw={draw} />
      <DrawPath d={MARK} color={ribbon.rose} width={4.2} length={90} delay={160} duration={900} draw={draw} />
    </Svg>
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
