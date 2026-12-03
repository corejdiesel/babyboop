import { useEffect } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

type Shape = 'heart' | 'star' | 'sparkle' | 'cloud';

const PATHS: Record<Shape, string> = {
  heart:
    'M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 20 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z',
  star: 'M50 6 L61 37 L94 38 L68 58 L77 91 L50 72 L23 91 L32 58 L6 38 L39 37 Z',
  sparkle: 'M50 4 C54 36 64 46 96 50 C64 54 54 64 50 96 C46 64 36 54 4 50 C36 46 46 36 50 4 Z',
  cloud:
    'M26 78 C12 78 4 68 4 57 C4 46 12 38 23 38 C25 22 37 12 52 12 C67 12 78 22 80 36 C90 37 96 46 96 56 C96 68 87 78 74 78 Z',
};

/** A little floating sticker that bobs and wobbles: the cute garnish around hero cards. */
export function Sticker({
  shape,
  color,
  size = 44,
  style,
  delay = 0,
  rotate = 0,
}: {
  shape: Shape;
  color: string;
  size?: number;
  style?: ViewStyle;
  delay?: number;
  rotate?: number;
}) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [delay, reduce, t]);
  const a = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 * t.value }, { rotate: `${rotate + 8 * (t.value - 0.5)}deg` }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style, a]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Path d={PATHS[shape]} fill={color} stroke={colors.surface} strokeWidth={6} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

export function StickerDot({ color, size, style }: { color: string; size: number; style?: ViewStyle }) {
  return (
    <View
      pointerEvents="none"
      style={[{ position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color }, style]}
    />
  );
}
