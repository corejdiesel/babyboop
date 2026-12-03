import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { IssueView } from '@/components/IssueView';
import { ModalShell } from '@/components/ModalShell';
import { Chip } from '@/components/ui';
import { colors, space } from '@/theme/tokens';

/**
 * Preview of this month's issue: as it lands in an inbox (blurred photos,
 * locked sounds) and as a verified reader sees it.
 */
// TODO(real): SEND — the scheduled send job renders monthlyIssue() per reader on send day.
export default function Preview() {
  const [mode, setMode] = useState<'email' | 'parent'>('email');
  return (
    <ModalShell title="Preview" background={colors.canvas}>
      <View style={{ flexDirection: 'row', gap: space.sm, justifyContent: 'center' }}>
        <Chip label="In their inbox" selected={mode === 'email'} onPress={() => setMode('email')} />
        <Chip label="After they verify" selected={mode === 'parent'} onPress={() => setMode('parent')} />
      </View>
      <Animated.View key={mode} entering={FadeIn.duration(250)}>
        <IssueView mode={mode} />
      </Animated.View>
    </ModalShell>
  );
}
