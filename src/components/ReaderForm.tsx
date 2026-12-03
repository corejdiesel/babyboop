import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';

import { Button, Chip, Field, Text } from './ui';
import { normaliseUkMobile, type Relationship, useStore } from '@/lib/store';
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
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const phoneRef = useRef<TextInputInstance>(null);

  const e164 = normaliseUkMobile(phone);
  const valid = name.trim().length > 0 && !!e164;

  const submit = () => {
    setTouched(true);
    if (!valid || !e164) return;
    addReader({ name: name.trim(), relationship, phone: e164 });
    setName('');
    setPhone('');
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
            : 'They’ll get a one-time text to confirm it’s them. That’s how we keep photos private.'
        }
      />
      <Button
        label={compact ? 'Add to circle' : 'Add to your circle'}
        kind="secondary"
        onPress={submit}
        disabled={!name.trim()}
      />
    </View>
  );
}
