import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';

import { Button, Chip, Field, Text } from './ui';
import { isEmail, normaliseUkMobile, type Relationship, useStore } from '@/lib/store';
import { colors, space } from '@/theme/tokens';

export const RELATIONSHIPS: { label: Relationship; emoji: string }[] = [
  { label: 'Grandma', emoji: '👵' },
  { label: 'Grandad', emoji: '👴' },
  { label: 'Aunt', emoji: '💐' },
  { label: 'Uncle', emoji: '🧢' },
  { label: 'Godparent', emoji: '🌟' },
  { label: 'Friend', emoji: '💛' },
  { label: 'Other', emoji: '🫶' },
];

export const relationshipEmoji = (r: Relationship) =>
  RELATIONSHIPS.find((x) => x.label === r)?.emoji ?? '🫶';

/** Add someone to the circle: name, who they are, and their mobile (for SMS verification). */
export function ReaderForm({ onAdded, compact }: { onAdded?: () => void; compact?: boolean }) {
  const addReader = useStore((s) => s.addReader);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState<Relationship>('Grandma');
  const [via, setVia] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const phoneRef = useRef<TextInputInstance>(null);

  const e164 = normaliseUkMobile(phone);
  const emailOk = isEmail(email);
  const contactOk = via === 'phone' ? !!e164 : emailOk;
  const valid = name.trim().length > 0 && contactOk;

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    addReader({
      name: name.trim(),
      relationship,
      ...(via === 'phone' && e164 ? { phone: e164 } : { email: email.trim().toLowerCase() }),
    });
    setName('');
    setPhone('');
    setEmail('');
    setTouched(false);
    onAdded?.();
  };

  return (
    <View style={{ gap: space.lg }}>
      <Field
        label="Their name"
        placeholder="e.g. Granny Sue"
        value={name}
        onChangeText={setName}
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
        autoCapitalize="words"
      />
      <View style={{ gap: 6 }}>
        <Text variant="caption" color={colors.inkMuted}>
          They are
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {RELATIONSHIPS.map((r) => (
            <Chip
              key={r.label}
              label={r.label}
              emoji={r.emoji}
              selected={relationship === r.label}
              onPress={() => setRelationship(r.label)}
            />
          ))}
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <Text variant="caption" color={colors.inkMuted}>
          Invite them by
        </Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Chip label="Text" emoji="💬" selected={via === 'phone'} onPress={() => setVia('phone')} />
          <Chip label="Email" emoji="✉️" selected={via === 'email'} onPress={() => setVia('email')} />
        </View>
      </View>
      {via === 'phone' ? (
        <Field
          ref={phoneRef}
          label="Their mobile"
          placeholder="07700 900123"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          onSubmitEditing={submit}
          hint={
            touched && !e164
              ? 'That doesn’t look like a UK mobile number.'
              : 'They’ll get a personal link by text that only works once. Opening it welcomes them straight into the circle.'
          }
        />
      ) : (
        <Field
          ref={phoneRef}
          label="Their email"
          placeholder="sue@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={submit}
          hint={
            touched && !emailOk
              ? 'That email doesn’t look quite right.'
              : 'We’ll email an invite. They’ll confirm their mobile with a one-time code before they can see photos.'
          }
        />
      )}
      <Button
        label={compact ? 'Add to circle' : 'Add to your circle'}
        kind="secondary"
        onPress={submit}
        disabled={!name.trim()}
      />
    </View>
  );
}
