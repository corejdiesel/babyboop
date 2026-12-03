import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { AnswerCard } from '@/components/QuestionDeck';
import { PressableScale, Rise, Text } from '@/components/ui';
import { deckFor, type Prompt, SAMPLE_STAGES } from '@/lib/prompts';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';
import { type IconName, ThreadIcon } from '@/components/Thread';

const ICON: Record<string, IconName> = { choice: 'circle', sound: 'sound', photo: 'camera', voice: 'mic', written: 'month' };

/** Browse every question as a list instead of swiping. Answers open in place. */
export default function Questions() {
  const children = useStore((s) => s.children);
  const child = children[0];
  const [stage, setStage] = useState<number | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const list: Prompt[] =
    stage === null && child
      ? deckFor(child)
      : deckFor({ id: 'stage', name: child?.name ?? 'Ava', dob: dobFor(stage ?? 0) });

  return (
    <AppScreen back tabs={false} title="Pick any" italic="you like.">
      <Rise index={1}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }} style={{ marginHorizontal: -space.gutter, paddingLeft: space.gutter }}>
          {child ? <StageChip label={`${child.name} now`} on={stage === null} onPress={() => setStage(null)} /> : null}
          {SAMPLE_STAGES.map((s) => (
            <StageChip key={s.stage} label={s.stage.replace(', weeks 20 to 40', '')} on={stage === s.months} onPress={() => setStage(s.months)} />
          ))}
          <View style={{ width: space.gutter }} />
        </ScrollView>
      </Rise>
      <Rise index={2} style={{ gap: space.sm }}>
        {list.map((p) => {
          const kind = p.choices ? 'choice' : (p.invite ?? 'written');
          const isOpen = open === p.id;
          return (
            <Animated.View key={p.id} layout={LinearTransition.duration(240)}>
              {isOpen ? (
                <Animated.View entering={FadeIn.duration(200)}>
                  <AnswerCard prompt={p} flat onSaved={() => setOpen(null)} onSkip={() => setOpen(null)} />
                </Animated.View>
              ) : (
                <PressableScale onPress={() => setOpen(p.id)} style={styles.row} scaleTo={0.99}>
                  <View style={styles.icon}>
                    <ThreadIcon name={ICON[kind]} size={16} draw={false} />
                  </View>
                  <Text variant="body" style={{ flex: 1, fontSize: 16 }}>
                    {p.text}
                  </Text>
                  <Text color={colors.inkFaint}>›</Text>
                </PressableScale>
              )}
            </Animated.View>
          );
        })}
      </Rise>
    </AppScreen>
  );
}

function dobFor(months: number) {
  const d = new Date();
  if (months < 0) d.setMonth(d.getMonth() + 3);
  else d.setMonth(d.getMonth() - months);
  return d.toISOString();
}

function StageChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={[styles.chip, on && styles.chipOn]}>
      <Text variant="bodyBold" style={{ fontSize: 13 }} color={on ? colors.onInk : colors.ink}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.lg, 
    backgroundColor: colors.surface,
  },
  icon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceTint, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: radii.pill, backgroundColor: colors.surfaceSoft, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink },
});
