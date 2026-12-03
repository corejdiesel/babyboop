import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThreadIcon, type IconName } from './Thread';
import { BoopButton, haptic, Text } from './ui';
import { colors, motion, radii, shadow } from '@/theme/tokens';

const ICONS: Record<string, IconName> = { home: 'month', collections: 'albums', circle: 'circle', capsule: 'capsule' };

/**
 * Floating pill tab bar (same idea as getsorted's bottom-nav pill) with the
 * pink "boop" add button sitting in the middle. Labels are 12px+ for
 * legibility, which was a lesson from getsorted's nav audit.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state.routes;
  const left = routes.slice(0, 2);
  const right = routes.slice(2);

  const renderTab = (route: (typeof routes)[number]) => {
    const index = routes.indexOf(route);
    const focused = state.index === index;
    const { options } = descriptors[route.key];
    const label = (options.title ?? route.name) as string;
    return (
      <Tab
        key={route.key}
        label={label}
        icon={ICONS[route.name] ?? 'month'}
        focused={focused}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            haptic.tap();
            navigateToTab(route.key);
          }
        }}
      />
    );
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View style={[styles.bar, shadow]}>
        {left.map(renderTab)}
        <View style={styles.centre}>
          <BoopButton onPress={() => router.push('/compose')} size={58}>
            <ThreadIcon name="plus" size={26} color={colors.onInk} weight={2.6} draw={false} />
          </BoopButton>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

function Tab({ label, icon, focused, onPress }: { label: string; icon: IconName; focused: boolean; onPress: () => void }) {
  const dot = useAnimatedStyle(() => ({
    opacity: withSpring(focused ? 1 : 0, motion.spring),
    transform: [{ scale: withSpring(focused ? 1 : 0.2, motion.spring) }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} style={styles.tab}>
      <ThreadIcon name={icon} size={22} color={focused ? colors.ink : colors.inkFaint} key={String(focused)} />
      <Text variant="bodyBold" style={{ fontSize: 12 }} color={focused ? colors.ink : colors.inkFaint}>
        {label}
      </Text>
      <Animated.View style={[styles.dot, dot]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceGlass,
    borderRadius: radii.pill,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
    paddingHorizontal: 10,
    height: 72,
    width: 360, 
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1, height: '100%' },
  centre: { width: 70, alignItems: 'center', marginTop: -26 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.ink, marginTop: 3 },
});
