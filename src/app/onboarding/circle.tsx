import { router } from 'expo-router';
import { View } from 'react-native';

import { OnboardingShell } from '@/components/OnboardingShell';
import { ReaderForm } from '@/components/ReaderForm';
import { ReaderRow } from '@/components/ReaderRow';
import { Button } from '@/components/ui';
import { useStore } from '@/lib/store';
import { space } from '@/theme/tokens';

export default function CircleStep() {
  const readers = useStore((s) => s.readers);
  const removeReader = useStore((s) => s.removeReader);
  const childName = useStore((s) => s.children[0]?.name) || 'your little one';

  return (
    <OnboardingShell
      step={2}
      total={3}
      title={`Who should hear about ${childName}?`}
      subtitle="Just the people who really matter. Grandparents, godparents, your best friend. You can add more any time."
      footer={
        <>
          <Button
            label={readers.length ? `Continue with ${readers.length} ${readers.length === 1 ? 'person' : 'people'}` : 'Continue'}
            onPress={() => router.push('/onboarding/schedule')}
            disabled={!readers.length}
          />
          <Button label="I’ll do this later" kind="ghost" onPress={() => router.push('/onboarding/schedule')} />
        </>
      }>
      {readers.length ? (
        <View style={{ gap: space.sm }}>
          {readers.map((r) => (
            <ReaderRow key={r.id} reader={r} onRemove={() => removeReader(r.id)} />
          ))}
        </View>
      ) : null}
      <ReaderForm compact />
    </OnboardingShell>
  );
}
