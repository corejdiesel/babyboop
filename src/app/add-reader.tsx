import { router } from 'expo-router';

import { ModalShell } from '@/components/ModalShell';
import { ReaderForm } from '@/components/ReaderForm';
import { haptic, Text } from '@/components/ui';
import { colors } from '@/theme/tokens';

// TODO(real): INVITES — POST /api/circles/:id/readers sends the SMS link or email invite (see docs/BACKEND.md).
export default function AddReader() {
  return (
    <ModalShell title="Add to your circle">
      <Text variant="body" color={colors.inkMuted}>
        Only people you add here can ever see your photos, and only after they’ve confirmed their number.
      </Text>
      <ReaderForm
        onAdded={() => {
          haptic.success();
          router.back();
        }}
      />
    </ModalShell>
  );
}
