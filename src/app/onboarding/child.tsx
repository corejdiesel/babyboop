import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';

import { DateField } from '@/components/DateField';
import { OnboardingShell } from '@/components/OnboardingShell';
import { Button, Chip, Field } from '@/components/ui';
import { ageLabel } from '@/lib/dates';
import { uid, useStore } from '@/lib/store';
import { space } from '@/theme/tokens';

export default function ChildStep() {
  const { parentName, children, setParentName, upsertChild } = useStore();
  const existing = children[0];
  const [you, setYou] = useState(parentName);
  const [name, setName] = useState(existing?.name ?? '');
  const [expecting, setExpecting] = useState(existing ? new Date(existing.dob) > new Date() : false);
  const [date, setDate] = useState<Date | null>(existing ? new Date(existing.dob) : null);
  const childRef = useRef<TextInputInstance>(null);

  const now = new Date();
  const thisYear = now.getFullYear();
  const dateOk = !!date && (expecting ? date > now : date <= now);
  const valid = !!you.trim() && !!name.trim() && dateOk;
  const label = name.trim() || (expecting ? 'Baby' : 'They');

  const hint = !date
    ? expecting
      ? 'Bump updates count too. We’ll switch to baby prompts when they arrive.'
      : 'We use this to pick prompts that fit their age.'
    : !dateOk
      ? expecting
        ? 'A due date should be in the future.'
        : 'A birthday should be in the past.'
      : expecting
        ? `${label}: ${ageLabel(date).toLowerCase()} 💛`
        : `${label} is ${ageLabel(date)} 💛`;

  const next = () => {
    if (!valid || !date) return;
    setParentName(you.trim());
    upsertChild({ id: existing?.id ?? uid(), name: name.trim(), dob: date.toISOString() });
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
          <Chip
            label="They’re here"
            emoji="👶"
            selected={!expecting}
            onPress={() => {
              setExpecting(false);
              setDate(null);
            }}
          />
          <Chip
            label="Expecting"
            emoji="🤰"
            selected={expecting}
            onPress={() => {
              setExpecting(true);
              setDate(null);
            }}
          />
        </View>
        <Field
          ref={childRef}
          label={expecting ? 'Baby’s name (or nickname)' : 'Their name'}
          placeholder={expecting ? 'e.g. Bean' : 'e.g. Ava'}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="next"
        />
        <DateField
          key={expecting ? 'due' : 'born'}
          label={expecting ? 'Due date' : 'Birthday'}
          value={date}
          onChange={setDate}
          minYear={expecting ? thisYear : thisYear - 12}
          maxYear={expecting ? thisYear + 1 : thisYear}
          hint={hint}
        />
      </View>
    </OnboardingShell>
  );
}
