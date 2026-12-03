import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppScreen } from '@/components/AppScreen';
import { Checkout } from '@/components/Checkout';
import { Button, Field, Rise, Text } from '@/components/ui';
import { PRICING } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { colors, radii, space } from '@/theme/tokens';

/**
 * "Get it posted": the Post edition. A printed issue through the letterbox
 * each month, for grandparents who'd rather hold it, or who have no email.
 * Anyone can sign up and pay. Physical goods, so web checkout (Stripe) is fine
 * in the app too. TODO(real): print partner API (see runbook).
 */
export default function Post() {
  const { children, addPostSignup, allowPrinting } = useStore();
  const child = children[0]?.name ?? 'Ava';
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [postcode, setPostcode] = useState('');
  const [payer, setPayer] = useState('');
  const [step, setStep] = useState<'form' | 'pay' | 'done'>('form');
  const ok = name.trim().length > 1 && address.trim().length > 5 && /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(postcode.trim());

  if (!allowPrinting)
    return (
      <AppScreen back tabs={false} kicker="Post edition" title="Printing is" italic="off." right={<View />}>
        <Text variant="body">The family has switched printing off for this circle, so the Post edition isn’t available.</Text>
      </AppScreen>
    );

  return (
    <AppScreen back tabs={false} kicker="The Post edition" title={step === 'done' ? 'It’s on' : `${child}, through`} italic={step === 'done' ? 'its way.' : 'the letterbox.'} right={<View />}>
      {step === 'form' ? (
        <Rise index={1} style={{ gap: space.lg }}>
          <View style={styles.paper}>
            <Text variant="caption" color={colors.inkMuted}>
              Every month
            </Text>
            <Text variant="body">A beautifully printed issue, posted first class on send day. Photos, notes, and a QR code to hear the sounds.</Text>
            <Text variant="bodyBold">{PRICING.postEdition.monthly} a month, posting included</Text>
          </View>
          <Field label="Who it’s for" placeholder="e.g. Great-Nana Joan" value={name} onChangeText={setName} autoCapitalize="words" />
          <Field label="Address" placeholder="House, street, town" value={address} onChangeText={setAddress} multiline autoComplete="street-address" />
          <Field label="Postcode" placeholder="e.g. SW1A 1AA" value={postcode} onChangeText={setPostcode} autoCapitalize="characters" autoComplete="postal-code" />
          <Field label="Who’s paying (optional)" placeholder="e.g. Grandma Sue" value={payer} onChangeText={setPayer} autoCapitalize="words" />
          <Button label="Continue" disabled={!ok} onPress={() => setStep('pay')} />
        </Rise>
      ) : null}
      {step === 'pay' ? (
        <Animated.View entering={FadeInDown.duration(300)}>
          <Checkout
            amount={PRICING.postEdition.monthly}
            label={`Post edition for ${name}, monthly`}
            onPaid={() => {
              addPostSignup({ name: name.trim(), address: address.trim(), postcode: postcode.trim().toUpperCase(), payer: payer.trim() || name.trim() });
              setStep('done');
            }}
          />
        </Animated.View>
      ) : null}
      {step === 'done' ? (
        <Animated.View entering={FadeIn.duration(400)} style={{ gap: space.lg }}>
          <Text variant="body">
            {name}’s first printed issue goes out on the next send day. We’ll email {payer || 'you'} a receipt each month, and you can stop any time.
          </Text>
          <Button label="Done" onPress={() => (router.canGoBack() ? router.back() : router.replace('/library'))} />
        </Animated.View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: '#F8F6D2', borderRadius: radii.xl, padding: space.xl, gap: space.sm },
});
