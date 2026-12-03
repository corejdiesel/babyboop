import { router } from 'expo-router';
import { View } from 'react-native';

import { OnboardingShell } from '@/components/OnboardingShell';
import { Button, Chip, haptic, Text } from '@/components/ui';
import { nextSendDate, prettyDate, SEND_DAY_LABEL, type SendDay } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';
import { ThreadIcon } from '@/components/Thread';

const PROMISES = [
  { icon: 'lock' as const, text: 'Photos only go to people who’ve verified their phone number.' },
  { icon: 'circle' as const, text: 'Your child’s photos are never used to train AI, sold, or shown to advertisers.' },
  { icon: 'month' as const, text: 'Emails show soft, blurred previews. The real photos stay behind a verified tap.' },
  { icon: 'albums' as const, text: 'Download everything, any time. It’s your family’s story.' },
  { icon: 'camera' as const, text: 'People in your circle can view, save and order prints or posted issues of what you share. You can turn printing off in Settings.' },
];

export default function ScheduleStep() {
  const sendDay = useStore((s) => s.sendDay);
  const setSendDay = useStore((s) => s.setSendDay);
  const finish = useStore((s) => s.finishOnboarding);
  const next = nextSendDate(sendDay);

  return (
    <OnboardingShell
      step={3}
      total={3}
      title="When should it go out?"
      subtitle="Add bits whenever you like during the month. We’ll gather them into one lovely update and nudge you before it sends. No pressure."
      footer={
        <>
        <Button
          label="Start my first issue"
          onPress={() => {
            haptic.success();
            finish();
            router.replace('/home');
          }}
        />
        <Text variant="small" color={colors.inkMuted} align="center">
          By starting, you agree to these, including printing by your circle.
        </Text>
        </>
      }>
      <View style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {(Object.keys(SEND_DAY_LABEL) as SendDay[]).map((d) => (
            <Chip key={d} label={SEND_DAY_LABEL[d]} selected={sendDay === d} onPress={() => setSendDay(d)} />
          ))}
        </View>
        <Text variant="small" color={colors.inkMuted}>
          Your first issue goes out on {prettyDate(next)}.
        </Text>
      </View>

      <View style={{ gap: space.md, backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg }}>
        <Text variant="caption" color={colors.inkMuted}>
          Our promise to you
        </Text>
        {PROMISES.map((p) => (
          <View key={p.text} style={{ flexDirection: 'row', gap: space.md }}>
            <ThreadIcon name={p.icon} size={20} draw={false} />
            <Text variant="small" style={{ flex: 1 }}>
              {p.text}
            </Text>
          </View>
        ))}
      </View>
    </OnboardingShell>
  );
}
