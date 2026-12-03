import { useEffect, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { haptic, Text } from './ui';
import { parseFlexibleDate } from '@/lib/dates';
import { colors, radii, space, type } from '@/theme/tokens';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ITEM = 40;
const VISIBLE = 5;

const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const fmt = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

/**
 * A date you can type OR spin. The text box accepts anything sensible
 * (14/6/25, 14.06.2025, 140625, 14 June 2025) and the three wheels below
 * follow it; spinning the wheels fills the box. Works the same on iOS,
 * Android and web (no native picker, so it looks on-brand everywhere).
 */
export function DateField({
  label,
  value,
  onChange,
  minYear,
  maxYear,
  hint,
}: {
  label: string;
  value: Date | null;
  onChange: (d: Date | null) => void;
  minYear: number;
  maxYear: number;
  hint?: string;
}) {
  const fallback = value ?? clampDate(new Date(), minYear, maxYear);
  const [text, setText] = useState(value ? fmt(value) : '');
  const [focused, setFocused] = useState(false);
  const [bad, setBad] = useState(false);

  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);
  const y = fallback.getFullYear();
  const m = fallback.getMonth();
  const d = fallback.getDate();
  const days = Array.from({ length: daysIn(y, m) }, (_, i) => i + 1);

  const set = (yy: number, mm: number, dd: number) => {
    const next = new Date(yy, mm, Math.min(dd, daysIn(yy, mm)));
    setText(fmt(next));
    setBad(false);
    onChange(next);
  };

  const onType = (t: string) => {
    setText(t);
    const parsed = parseFlexibleDate(t);
    if (parsed && parsed.getFullYear() >= minYear && parsed.getFullYear() <= maxYear) {
      setBad(false);
      onChange(parsed);
    } else {
      onChange(null);
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <Text variant="caption" color={colors.inkMuted}>
        {label}
      </Text>
      <TextInput
        value={text}
        onChangeText={onType}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          const parsed = parseFlexibleDate(text);
          if (parsed && parsed.getFullYear() >= minYear && parsed.getFullYear() <= maxYear) setText(fmt(parsed));
          else if (text.trim()) setBad(true);
        }}
        placeholder="Type it (e.g. 14/6/25) or spin below"
        placeholderTextColor={colors.inkFaint}
        keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
        style={[styles.input, focused && styles.inputFocused]}
      />
      <View style={styles.wheels}>
        <View pointerEvents="none" style={styles.band} />
        <Wheel items={days.map(String)} index={d - 1} onIndex={(i) => set(y, m, i + 1)} flex={0.8} />
        <Wheel items={MONTHS} index={m} onIndex={(i) => set(y, i, d)} flex={1} />
        <Wheel items={years.map(String)} index={y - minYear} onIndex={(i) => set(years[i], m, d)} flex={1.1} />
        <LinearGradient
          pointerEvents="none"
          colors={[colors.surfaceSoft, 'rgba(239,235,229,0)']}
          style={[styles.fade, { top: 0 }]}
        />
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(239,235,229,0)', colors.surfaceSoft]}
          style={[styles.fade, { bottom: 0 }]}
        />
      </View>
      {bad ? (
        <Text variant="small" color={colors.danger}>
          We couldn’t read that date. Try 14/6/25, or spin the wheels.
        </Text>
      ) : hint ? (
        <Text variant="small" color={colors.inkMuted}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

function clampDate(d: Date, minYear: number, maxYear: number) {
  if (d.getFullYear() < minYear) return new Date(minYear, 0, 1);
  if (d.getFullYear() > maxYear) return new Date(maxYear, 11, 31);
  return d;
}

function Wheel({
  items,
  index,
  onIndex,
  flex,
}: {
  items: string[];
  index: number;
  onIndex: (i: number) => void;
  flex: number;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastIndex = useRef(index);
  const tick = useRef(index);
  const userScrolling = useRef(false);

  // Follow external changes (typing) by scrolling to the new index.
  useEffect(() => {
    if (userScrolling.current) return;
    lastIndex.current = index;
    tick.current = index;
    ref.current?.scrollTo({ y: index * ITEM, animated: true });
  }, [index]);

  const commit = (y: number) => {
    userScrolling.current = false;
    const i = Math.max(0, Math.min(items.length - 1, Math.round(y / ITEM)));
    ref.current?.scrollTo({ y: i * ITEM, animated: true });
    if (i !== lastIndex.current) {
      lastIndex.current = i;
      onIndex(i);
    }
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const i = Math.round(y / ITEM);
    if (userScrolling.current && i !== tick.current) {
      tick.current = i;
      haptic.tap();
    }
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => commit(y), 140);
  };

  return (
    <ScrollView
      ref={ref}
      style={{ flex, height: ITEM * VISIBLE }}
      contentContainerStyle={{ paddingVertical: ITEM * 2 }}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM}
      decelerationRate="fast"
      scrollEventThrottle={32}
      onScrollBeginDrag={() => (userScrolling.current = true)}
      onTouchStart={() => (userScrolling.current = true)}
      onScroll={onScroll}
      contentOffset={{ x: 0, y: index * ITEM }}>
      {items.map((label, i) => (
        <View key={label + i} style={{ height: ITEM, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            variant="lead"
            style={{ fontFamily: i === index ? 'HankenGrotesk_600SemiBold' : 'HankenGrotesk_400Regular' }}
            color={i === index ? colors.ink : colors.inkMuted}>
            {label}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: {
    ...type.lead,
    color: colors.ink,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.md,
    paddingHorizontal: space.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.hairline,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}),
  },
  inputFocused: { borderColor: colors.pinkDeep },
  wheels: {
    flexDirection: 'row',
    height: ITEM * VISIBLE,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.lg,
    overflow: 'hidden',
    paddingHorizontal: space.sm,
  },
  band: {
    position: 'absolute',
    left: space.sm,
    right: space.sm,
    top: ITEM * 2,
    height: ITEM,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  fade: { position: 'absolute', left: 0, right: 0, height: ITEM * 1.6 },
});
