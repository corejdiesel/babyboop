import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { issueKey } from '@/lib/dates';
import { type Moment, type Reader, useStore } from '@/lib/store';

/** Seeds a believable family (no real people or photos) and opens the app. */
export function demoData(plan: 'lite' | 'pro' = 'pro') {
  const now = new Date();
  const ago = (months: number, day = 3) => {
    const d = new Date(now.getFullYear(), now.getMonth() - months, Math.min(day, now.getDate() || 1), 10);
    return d;
  };
  const dob = new Date(now.getFullYear(), now.getMonth() - 6, Math.max(1, now.getDate() - 9));
  let seq = 0;
  const m = (months: number, day: number, x: Partial<Moment>): Moment => ({
    id: `demo-${seq++}`,
    issue: issueKey(ago(months, day)),
    childIds: ['ava'],
    text: '',
    photos: [],
    createdAt: ago(months, day).toISOString(),
    ...x,
  });

  const moments: Moment[] = [
    m(0, 3, {
      prompt: 'What has Ava tasted for the first time?',
      text: 'Avocado, sweet potato and (briefly) broccoli. The broccoli face is going in the family archive forever.',
      photos: ['demo:#FFD9C7:🥑', 'demo:#DDF5EA:🥦', 'demo:#FFF0B3:🥄', 'demo:#FFC9DE:😝'],
      collectionId: 'food',
      reactions: { '❤️': ['Grandad Pete', 'Auntie Mel'], '😂': ['Grandad Pete', 'Auntie Mel', 'Jess'] },
      comments: [
        { id: 'c1', by: 'Grandad Pete', text: 'She gets the broccoli opinion from me.', at: now.toISOString() },
        { id: 'c2', by: 'Auntie Mel', text: 'That face!! 😭', at: now.toISOString() },
      ],
    }),
    m(0, 3, {
      text: 'First proper bath in the big tub. Splashed Dad, then looked shocked that water is wet.',
      videos: [{ id: 'v1', uri: 'demo:#CDE7FC:🛁', seconds: 18 }],
      collectionId: 'funny',
      reactions: { '😂': ['Grandad Pete'] },
    }),
    m(0, 2, {
      prompt: 'Record Ava’s babble',
      audio: [{ id: 'a1', kind: 'sound', seconds: 14, label: 'Babbling at the cat, 7am' }],
      collectionId: 'sounds',
      reactions: { '🥹': ['Grandad Pete'] },
    }),
    m(0, 2, {
      prompt: 'First foods: hit or miss?',
      choice: 'Wore it 🎨',
      photos: ['demo:#BFE2FF:🎨'],
      collectionId: 'funny',
    }),
    m(0, 1, {
      prompt: 'Is Ava sitting up, scooting or on the move?',
      text: 'Sitting up on her own as of Tuesday! She looks very pleased with herself, then topples sideways into the cushions.',
      photos: ['demo:#FDE6EF:🧸'],
      audio: [{ id: 'a2', kind: 'voice', seconds: 21, transcript: 'She did it, she actually sat up on her own and then just looked at us like, obviously.' }],
      collectionId: 'firsts',
      reactions: { '👏': ['Grandad Pete', 'Auntie Mel'] },
    }),
    m(1, 14, { prompt: 'What makes Ava laugh?', text: 'Peekaboo with a muslin. Every single time.', photos: ['demo:#FFC9DE:🙈', 'demo:#E3D4FF:😂'], collectionId: 'funny' }),
    m(1, 9, { prompt: 'Record Ava’s giggle', audio: [{ id: 'a3', kind: 'sound', seconds: 9, label: 'The giggle' }], collectionId: 'sounds' }),
    m(1, 4, { prompt: 'Any firsts this month?', text: 'First swim! She was unimpressed, then thrilled.', photos: ['demo:#BFE2FF:🏊'], collectionId: 'firsts' }),
    m(3, 12, { prompt: 'Record Ava’s giggle', text: 'The very first proper laugh, at the dog.', photos: ['demo:#FFF0B3:🐶'], collectionId: 'firsts' }),
    m(4, 6, { prompt: 'What noises does Ava make?', photos: ['demo:#E3D4FF:🌙', 'demo:#CDE7FC:🍼'], audio: [{ id: 'a4', kind: 'sound', seconds: 7, label: 'Newborn squeaks' }] }),
    m(5, 25, { prompt: 'Tell everyone about the day Ava arrived.', text: 'Ava Rose, 7lb 2oz, born at 4:12am with a full head of hair.', photos: ['demo:#FCDDE9:👶', 'demo:#FFF9E6:🌅'], collectionId: 'firsts' }),
    // Leo, big brother (3)
    m(0, 2, { childIds: ['leo'], prompt: 'What did Leo tell you about his day?', text: 'Leo announced nursery has a “spider hospital”. Nobody can confirm this.', photos: ['demo:#DDF5EA:🕷️', 'demo:#FFF0B3:🦖'] }),
    m(0, 1, { childIds: ['leo'], prompt: 'Record Leo singing', audio: [{ id: 'a5', kind: 'sound', seconds: 22, label: 'Twinkle Twinkle, Leo’s version' }] }),
    m(1, 10, { childIds: ['leo'], text: 'First go on a scooter. Fearless, then very fearful.', photos: ['demo:#CDE7FC:🛴'], videos: [{ id: 'v2', uri: 'demo:#FFC9DE:🛴', seconds: 12 }] }),
    m(0, 3, { childIds: ['ava', 'leo'], prompt: 'One photo that sums up the month, and why?', text: 'Leo “reading” Ava a bedtime story. She was asleep in a minute, he wasn’t.', photos: ['demo:#FCDDE9:📚'] }),
    m(2, 20, { prompt: 'Has Ava rolled over yet?', text: 'Front to back, mostly by accident.', photos: ['demo:#FFF0B3:🌼'], collectionId: 'firsts' }),
  ];

  const at = now.toISOString();
  /** Opens for the issues already sent (1..n months ago), with the day of the month they opened. */
  const opened = (...ago: [number, number][]) =>
    Object.fromEntries(ago.map(([a, day]) => [issueKey(new Date(now.getFullYear(), now.getMonth() - a, 1)), new Date(now.getFullYear(), now.getMonth() - a + 1, day, 8).toISOString()]));
  const readers: Reader[] = [
    { id: 'r5', name: 'Great-Nana Joan', relationship: 'Other', status: 'verified', invitedVia: 'sms_link', delivery: 'post', canPrint: true, addedAt: at },
    { id: 'r1', name: 'Grandma Sue', relationship: 'Grandma', email: 'sue@example.com', phone: '+447700900123', status: 'verified', invitedVia: 'email', delivery: 'email', opens: opened([1, 1], [2, 1], [3, 2], [4, 1]), addedAt: at },
    { id: 'r2', name: 'Grandad Pete', relationship: 'Grandad', phone: '+447700900456', status: 'verified', invitedVia: 'sms_link', delivery: 'sms', opens: opened([2, 4], [3, 3]), nudges: 1, addedAt: at },
    { id: 'r3', name: 'Auntie Mel', relationship: 'Aunt', email: 'mel@example.com', status: 'invited', invitedVia: 'email', delivery: 'email', canPrint: false, addedAt: at },
    { id: 'r4', name: 'Jess Taylor', relationship: 'Friend', phone: '+447700900789', status: 'pending_approval', invitedVia: 'share_link', delivery: 'sms', addedAt: at },
  ];

  return {
    onboarded: true,
    parentName: 'Alison',
    children: [
      { id: 'ava', name: 'Ava', dob: dob.toISOString() },
      { id: 'leo', name: 'Leo', dob: new Date(now.getFullYear() - 3, now.getMonth() - 2, 14).toISOString() },
    ],
    sendDay: 'first' as const,
    readers,
    moments,
    dismissedPrompts: [],
    aiHelper: true,
    plan,
    letters: [
      { id: 'l1', from: 'Alison', text: 'The night you were born…', openAt: new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate()).toISOString(), createdAt: at },
    ],
  };
}

export default function Demo() {
  const { to, plan } = useLocalSearchParams<{ to?: string; plan?: string }>();
  const seedDemo = useStore((s) => s.seedDemo);
  const seeded = useStore((s) => s.children[0]?.id === 'ava' && s.moments.some((m) => m.id.startsWith('demo-')));
  useEffect(() => {
    seedDemo(demoData(plan === 'lite' ? 'lite' : 'pro'));
  }, [seedDemo, plan]);
  if (!seeded) return null;
  return <Redirect href={(to && to.startsWith('/') ? to : '/home') as '/home'} />;
}
