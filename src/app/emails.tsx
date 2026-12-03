import { createElement, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Chip, Text } from '@/components/ui';
import { SAMPLES } from '@/lib/email/samples';
import { colors, radii, space } from '@/theme/tokens';

const NAMES: Record<string, string> = {
  'monthly-issue': 'Monthly issue',
  invite: 'Invite',
  'trial-ending-parent': 'Trial ending (parent)',
  'trial-ending-circle': 'Trial ending (circle)',
  'sponsor-thanks': 'Sponsor thank-you',
  'year-book': 'Year book reminder',
  'gift-card': 'Gift card',
};

/** Internal preview of every email template, exactly as sent (web only). */
export default function Emails() {
  const keys = Object.keys(SAMPLES);
  const [k, setK] = useState(keys[0]);
  const e = SAMPLES[k];
  return (
    <AppScreen back tabs={false} kicker="Internal" title="Email" italic="templates" right={<View />}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {keys.map((x) => (
          <Chip key={x} label={NAMES[x] ?? x} selected={x === k} onPress={() => setK(x)} />
        ))}
      </ScrollView>
      <View style={{ gap: 2 }}>
        <Text variant="bodyBold">{e.subject}</Text>
        <Text variant="small" color={colors.inkMuted}>
          {e.preheader}
        </Text>
      </View>
      {Platform.OS === 'web' ? (
        <View style={{ borderRadius: radii.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.hairline, height: 1100 }}>
          {createElement('iframe', { srcDoc: e.html, title: e.subject, style: { border: 0, width: '100%', height: '100%' } })}
        </View>
      ) : (
        <Text variant="small">Open on the web to preview.</Text>
      )}
    </AppScreen>
  );
}
