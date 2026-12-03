import { router } from 'expo-router';
import { View } from 'react-native';

import { OnboardingShell } from '@/components/OnboardingShell';
import { Button, Chip, haptic, Rise, Text } from '@/components/ui';
import { nextSendDate, prettyDate, SEND_DAY_LABEL, type SendDay } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

const PROMISES = [
  { emoji: '🔒', text: 'Photos only go to people who’ve verified their phone number.' },
  { emoji: '🙅‍♀️', text: 'Your child’s photos are never used to train AI, sold, or shown to advertisers.' },
  { emoji: '🌫️', text: 'Emails show soft, blurred previews. The real photos stay behind a verified tap.' },
  { emoji: '📦', text: 'Download everything, any time. It’s your family’s story.' },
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
        <Button
          label="Start my first issue"
          kind="pink"
          onPress={() => {
            haptic.success();
            finish();
            router.replace('/home');
          }}
        />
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
        <Text variant="caption" color={colors.accent}>
          Our promise to you
        </Text>
        {PROMISES.map((p, i) => (
          <Rise key={p.text} index={i + 1} style={{ flexDirection: 'row', gap: space.md }}>
            <Text style={{ fontSize: 18 }}>{p.emoji}</Text>
            <Text variant="small" style={{ flex: 1 }}>
              {p.text}
            </Text>
          </Rise>
        ))}
      </View>
    </OnboardingShell>
  );
}
