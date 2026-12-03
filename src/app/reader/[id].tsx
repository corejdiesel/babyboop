import { router, useLocalSearchParams } from 'expo-router';
import { Linking, StyleSheet, Switch, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button, Field, haptic, Pill, PressableScale, Rise, Text } from '@/components/ui';
import { issueKey, monthName } from '@/lib/dates';
import { resendSubject, whatsappNudge } from '@/lib/email/templates';
import { prettyPhone, type Reader, useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';
import { useState } from 'react';

const VIA = { sms_link: 'Text invite (single-use link)', email: 'Email invite, confirmed by code', share_link: 'Share link, approved by you' } as const;

/** One person in the circle: how they joined, what they've opened, delivery, printing, and nudges. */
export default function ReaderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { readers, children, updateReader, removeReader, markInvited, allowPrinting } = useStore();
  const r = readers.find((x) => x.id === id);
  const child = children[0]?.name ?? 'Ava';
  const [email, setEmail] = useState('');
  if (!r) return <AppScreen back tabs={false} title="Not found" right={<View />}><Text>That person isn’t in the circle any more.</Text></AppScreen>;

  const now = new Date();
  const lastSent = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastKey = issueKey(lastSent);
  const sent = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 1 - i, 1));
  const openedLast = !!r.opens?.[lastKey];
  const noContact = !r.email && !r.phone;

  return (
    <AppScreen back tabs={false} kicker={r.relationship} title={r.name} right={<View />}>
      <Rise index={1} style={styles.box}>
        <Row label="Status">
          <Pill label={r.status === 'verified' ? 'Verified' : r.status === 'pending_approval' ? 'Waiting for you' : r.status === 'invited' ? 'Invite sent' : 'Not invited'} tone={r.status === 'verified' ? 'success' : r.status === 'pending_approval' ? 'pink' : 'warn'} />
        </Row>
        <Row label="Joined by">{<Text variant="small">{r.invitedVia ? VIA[r.invitedVia] : '—'}</Text>}</Row>
        <Row label="Contact">
          <Text variant="small">{[r.phone && prettyPhone(r.phone), r.email].filter(Boolean).join(' · ') || 'None yet'}</Text>
        </Row>
        {r.status === 'pending_approval' ? (
          <Button label={`Let ${r.name.split(' ')[0]} in`} onPress={() => markInvited(r.id)} />
        ) : null}
      </Rise>

      <Rise index={2} style={styles.box}>
        <Text variant="bodyBold">How they get each issue</Text>
        <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
          {(['email', 'sms', 'post'] as Reader['delivery'][]).map((d) => (
            <PressableScale
              key={d}
              onPress={() => {
                haptic.tap();
                updateReader(r.id, { delivery: d });
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: r.delivery === d }}
              style={[styles.opt, r.delivery === d && styles.optOn]}>
              <Text variant="bodyBold" style={{ fontSize: 14 }}>
                {d === 'email' ? 'Email' : d === 'sms' ? 'Text' : 'Post edition'}
              </Text>
            </PressableScale>
          ))}
        </View>
        {r.delivery === 'post' ? (
          <Text variant="small" color={colors.inkMuted}>
            A printed issue goes through their door each month. Anyone can pay for it, or it’s included in the Grandparent Bundle.
          </Text>
        ) : null}
        {noContact || (!r.email && r.delivery !== 'post') ? (
          <View style={{ gap: space.sm, marginTop: space.sm }}>
            <Text variant="small">
              No email? You can make one for them. It forwards issues to this phone or a printer, and you can hand it over any time.
            </Text>
            <Field label="Make an email" placeholder={`${r.name.split(' ').pop()?.toLowerCase() ?? 'nana'}.${child.toLowerCase()}@babyboop.me`} value={email} onChangeText={setEmail} autoCapitalize="none" />
            <Button
              small
              kind="secondary"
              label="Set it up"
              onPress={() => {
                const e = email.trim() || `${(r.name.split(' ').pop() ?? 'nana').toLowerCase()}.${child.toLowerCase()}@babyboop.me`;
                updateReader(r.id, { email: e, managedEmail: true, delivery: 'email' });
                haptic.success();
              }}
            />
          </View>
        ) : null}
        {r.managedEmail ? (
          <Text variant="small" color={colors.success}>
            You set up {r.email} for them. TODO(real): forwarding + handover.
          </Text>
        ) : null}
      </Rise>

      <Rise index={3} style={styles.box}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyBold">Can save and order prints</Text>
            <Text variant="small" color={colors.inkMuted}>
              {allowPrinting ? 'Your circle allows printing. You can switch it off just for this person.' : 'Printing is off for the whole circle in Settings.'}
            </Text>
          </View>
          <Switch
            value={allowPrinting && r.canPrint !== false}
            disabled={!allowPrinting}
            onValueChange={(v) => updateReader(r.id, { canPrint: v })}
            trackColor={{ true: colors.accent, false: colors.hairline }}
            accessibilityLabel={`Allow ${r.name} to save and print`}
          />
        </View>
      </Rise>

      <Rise index={4} style={styles.box}>
        <Text variant="bodyBold">Issues they’ve opened</Text>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {sent.map((d) => {
            const k = issueKey(d);
            const o = r.opens?.[k];
            return (
              <View key={k} style={[styles.month, o ? styles.monthOn : null]} accessibilityLabel={`${monthName(d)}: ${o ? 'opened' : 'not opened'}`}>
                <Text variant="small" style={{ fontFamily: 'HankenGrotesk_500Medium' }}>
                  {monthName(d).slice(0, 3)}
                </Text>
                <Text variant="small" color={o ? colors.success : colors.inkFaint}>
                  {o ? '✓' : '·'}
                </Text>
              </View>
            );
          })}
        </View>
        {r.delivery !== 'post' && !openedLast && r.status === 'verified' ? (
          <View style={{ gap: space.sm }}>
            <Text variant="small" color={colors.inkMuted}>
              {r.name.split(' ')[0]} hasn’t seen {monthName(lastSent)} yet. We’ll resend it with a new subject: “{resendSubject(child, monthName(lastSent), 'her first giggle')}”.
            </Text>
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              <Button small label="Resend now" onPress={() => { haptic.success(); updateReader(r.id, { nudges: (r.nudges ?? 0) + 1 }); }} />
              <Button
                small
                kind="secondary"
                label="Nudge on WhatsApp"
                onPress={() => Linking.openURL(whatsappNudge({ reader: r.name.split(' ')[0], child, month: monthName(lastSent), url: 'https://babyboop.app/read' }))}
              />
            </View>
            {r.nudges ? (
              <Text variant="small" color={colors.inkFaint}>
                Reminded {r.nudges} {r.nudges === 1 ? 'time' : 'times'} this month.
              </Text>
            ) : null}
          </View>
        ) : null}
      </Rise>

      <Button
        kind="ghost"
        label={`Remove ${r.name.split(' ')[0]} from the circle`}
        onPress={() => {
          removeReader(r.id);
          router.back();
        }}
      />
    </AppScreen>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md }}>
      <Text variant="small" color={colors.inkMuted}>
        {label}
      </Text>
      <View style={{ flexShrink: 1, alignItems: 'flex-end' }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surfaceSoft, borderRadius: radii.lg, padding: space.lg, gap: space.md },
  opt: { paddingHorizontal: 14, height: 38, justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 2, borderColor: 'transparent' },
  optOn: { borderColor: colors.ink },
  month: { width: 52, paddingVertical: 8, alignItems: 'center', borderRadius: radii.sm, backgroundColor: colors.surface },
  monthOn: { backgroundColor: colors.successSoft },
});
