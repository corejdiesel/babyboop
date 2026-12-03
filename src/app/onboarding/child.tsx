import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';

import { OnboardingShell } from '@/components/OnboardingShell';
import { Button, Chip, Field } from '@/components/ui';
import { ageLabel, parseUkDate } from '@/lib/dates';
import { uid, useStore } from '@/lib/store';
import { space } from '@/theme/tokens';

function toUk(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** Auto-insert slashes as you type a date: 0312 → 03/12 */
function maskDate(s: string) {
  const d = s.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export default function ChildStep() {
  const { parentName, children, setParentName, upsertChild } = useStore();
  const existing = children[0];
  const [you, setYou] = useState(parentName);
  const [name, setName] = useState(existing?.name ?? '');
  const [expecting, setExpecting] = useState(existing ? new Date(existing.dob) > new Date() : false);
  const [date, setDate] = useState(toUk(existing?.dob));
  const childRef = useRef<TextInputInstance>(null);
  const dateRef = useRef<TextInputInstance>(null);

  const parsed = parseUkDate(date);
  const dateOk = !!parsed && (expecting ? parsed > new Date() : parsed <= new Date());
  const valid = you.trim() && name.trim() && dateOk;

  const hint =
    date.length < 10
      ? expecting
        ? 'Bump updates count too. We’ll switch to baby prompts when they arrive.'
        : 'We use this to pick prompts that fit their age.'
      : !parsed
        ? 'Hmm, that date doesn’t look right.'
        : !dateOk
          ? expecting
            ? 'A due date should be in the future.'
            : 'A birthday should be in the past.'
          : ageLabel(parsed);

  const next = () => {
    if (!valid || !parsed) return;
    setParentName(you.trim());
    upsertChild({ id: existing?.id ?? uid(), name: name.trim(), dob: parsed.toISOString() });
    router.push('/onboarding/circle');
  };

  return (
    <OnboardingShell
      step={1}
      total={3}
      title="Who’s the star of the show?"
      subtitle="You can add brothers and sisters later."
      footer={<Button label="Continue" onPress={next} disabled={!valid} />}>
      <View style={{ gap: space.lg }}>
        <Field
          label="Your first name"
          placeholder="e.g. Alison"
          value={you}
          onChangeText={setYou}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => childRef.current?.focus()}
        />
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Chip label="They’re here" emoji="👶" selected={!expecting} onPress={() => setExpecting(false)} />
          <Chip label="Expecting" emoji="🤰" selected={expecting} onPress={() => setExpecting(true)} />
        </View>
        <Field
          ref={childRef}
          label={expecting ? 'Baby’s name (or nickname)' : 'Their name'}
          placeholder={expecting ? 'e.g. Bean' : 'e.g. Ava'}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => dateRef.current?.focus()}
        />
        <Field
          ref={dateRef}
          label={expecting ? 'Due date' : 'Birthday'}
          placeholder="DD/MM/YYYY"
          keyboardType="number-pad"
          value={date}
          onChangeText={(t) => setDate(maskDate(t))}
          maxLength={10}
          hint={hint}
          onSubmitEditing={next}
        />
      </View>
    </OnboardingShell>
  );
}
