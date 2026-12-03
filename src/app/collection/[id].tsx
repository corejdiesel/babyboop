import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { MomentCard } from '@/components/MomentCard';
import { Rise, Text } from '@/components/ui';
import { monthName } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, space } from '@/theme/tokens';

export default function CollectionView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { collections, moments } = useStore();
  const c = collections.find((x) => x.id === id);
  const items = moments.filter((m) => m.collectionId === id);
  const byIssue = [...new Set(items.map((m) => m.issue))];
  return (
    <AppScreen back tabs={false} kicker={`${c?.emoji ?? ''} Collection`} title={c?.name ?? 'Collection'}>
      {byIssue.length === 0 ? (
        <Text color={colors.inkMuted}>Nothing here yet. Tag a moment into {c?.name} and it’ll appear here.</Text>
      ) : (
        byIssue.map((issue, i) => (
          <Rise key={issue} index={i + 1} style={{ gap: space.md }}>
            <Text variant="caption" color={colors.inkMuted}>
              {monthName(new Date(`${issue}-02`))}
            </Text>
            <View style={{ gap: space.md }}>
              {items.filter((m) => m.issue === issue).map((m) => (
                <MomentCard key={m.id} moment={m} reader />
              ))}
            </View>
          </Rise>
        ))
      )}
    </AppScreen>
  );
}
