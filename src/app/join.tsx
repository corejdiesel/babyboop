import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Orbs } from '@/components/Orbs';
import { Ribbons } from '@/components/Ribbons';
import { Button, Card, Field, haptic, Logo, PressableScale, Text } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, fonts, radii, space } from '@/theme/tokens';
import { ThreadIcon } from '@/components/Thread';

type Step = 'invite' | 'phone' | 'code' | 'done';
type Via = 'sms' | 'email' | 'link';

/**
 * How a reader joins (trust tiers, Joe 3 Dec 2026):
 *  - sms: personal single-use link bound to their number. Opening it counts as
 *    phone-verified, so they skip straight to "done".
 *  - email: confirm a mobile with a 6-digit code.
 *  - link: public share link. Code, then the parent approves.
 */
// TODO(real): SMS — send and check codes via the SMS provider (Twilio Verify or similar) through POST /api/verify/start and /api/verify/check. See runbook §SMS.
export default function Join() {
  const params = useLocalSearchParams<{ step?: Step; via?: Via }>();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>(params.step ?? 'invite');
  const via: Via = params.via ?? 'email';
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState(params.step === 'code' ? '4271' : '');
  const codeRef = useRef<TextInputInstance>(null);
  const { parentName, children } = useStore();
  const who = parentName || 'Alison';
  const name = children[0]?.name ?? 'Ava';

  const onCode = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 6);
    setCode(d);
    if (d.length === 6) {
      haptic.success();
      setTimeout(() => setStep('done'), 350);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Orbs variant="hero" opacity={0.45} />
      <Ribbons opacity={step === 'invite' ? 1 : 0.4} />
      <View style={[styles.wrap, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}>
        <Logo size={24} />
        <View style={{ flex: 1 }} />
        <Animated.View key={step} entering={FadeInDown.duration(420)} style={{ width: '100%' }}>
          {step === 'invite' ? (
            <Card style={{ gap: space.lg }}>
              <Text variant="caption" color={colors.inkMuted}>
                You’re invited
              </Text>
              <Text style={styles.h}>
                {who} would love you to follow <Text style={[styles.h, { fontFamily: fonts.displayItalic }]}>{name}’s</Text> little life.
              </Text>
              <Text variant="body" color={colors.inkMuted}>
                One private update a month: photos, little stories and the odd giggle. No app needed, no group chat.
              </Text>
              {via === 'sms' ? (
                <View style={styles.note}>
                  <Text variant="small">This link is just for you and works once. Opening it confirms it’s you.</Text>
                </View>
              ) : null}
              <Button label={`Join ${name}’s circle`} onPress={() => setStep(via === 'sms' ? 'done' : 'phone')} />
            </Card>
          ) : null}

          {step === 'phone' ? (
            <Card style={{ gap: space.lg }}>
              <Text style={styles.h}>What’s your mobile?</Text>
              <Text variant="body" color={colors.inkMuted}>
                We’ll text you a code once. It’s how we know photos of {name} only reach the people {who} chose.
              </Text>
              <Field label="Mobile number" placeholder="07700 900123" keyboardType="phone-pad" value={phone} onChangeText={setPhone} autoFocus />
              <Button label="Text me a code" disabled={phone.replace(/\D/g, '').length < 10} onPress={() => setStep('code')} />
              <Text variant="small" color={colors.inkFaint} align="center">
                We never share your number or use it for marketing.
              </Text>
            </Card>
          ) : null}

          {step === 'code' ? (
            <Card style={{ gap: space.lg }}>
              <Text style={styles.h}>Enter the 6-digit code</Text>
              <Text variant="body" color={colors.inkMuted}>
                Sent to {phone || '07700 900123'}.
              </Text>
              <PressableScale onPress={() => codeRef.current?.focus()} style={styles.boxes} scaleTo={1}>
                {Array.from({ length: 6 }, (_, i) => (
                  <View key={i} style={[styles.box, i === code.length && styles.boxOn]}>
                    {code[i] ? (
                      <Animated.View entering={ZoomIn.duration(160)}>
                        <Text style={styles.digit}>{code[i]}</Text>
                      </Animated.View>
                    ) : null}
                  </View>
                ))}
              </PressableScale>
              <TextInput
                ref={codeRef}
                value={code}
                onChangeText={onCode}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                autoFocus
                style={styles.hidden}
              />
              <Text variant="small" color={colors.inkMuted} align="center">
                Didn’t get it? Resend in 0:24
              </Text>
            </Card>
          ) : null}

          {step === 'done' ? (
            <Card style={{ gap: space.lg, alignItems: 'center' }}>
              <Animated.View entering={ZoomIn.springify().damping(12)}>
                <ThreadIcon name={via === 'link' ? 'capsule' : 'circle'} size={48} color={colors.pinkDeep} />
              </Animated.View>
              <Text style={[styles.h, { textAlign: 'center' }]}>{via === 'link' ? `Nearly there` : `You’re in, Sue.`}</Text>
              <Text variant="body" color={colors.inkMuted} align="center">
                {via === 'link'
                  ? `Your phone is confirmed. ${who} just needs to say yes, and we’ll text you the moment they do.`
                  : `This phone can now open ${name}’s photos and sounds. Updates will arrive by email on the 1st.`}
              </Text>
              {via === 'link' ? null : (
                <Animated.View entering={FadeInUp.delay(200)} style={{ alignSelf: 'stretch' }}>
                  <Button label={`Open ${name}’s issue`} onPress={() => router.replace('/read')} />
                </Animated.View>
              )}
            </Card>
          ) : null}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', paddingHorizontal: space.lg, width: '100%', maxWidth: 480, alignSelf: 'center' },
  h: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.5, color: colors.ink },
  note: { backgroundColor: colors.surfaceTint, borderRadius: radii.md, padding: space.md },
  boxes: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  box: { width: 44, height: 54, borderRadius: radii.md, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'transparent' },
  boxOn: { borderColor: colors.accent, backgroundColor: colors.surface },
  digit: { fontFamily: fonts.display, fontSize: 24, color: colors.ink },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
});
