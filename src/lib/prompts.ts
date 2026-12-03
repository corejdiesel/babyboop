/**
 * Age-appropriate prompts, hand-written (no AI, per the plan's D9).
 * Each band covers an age range in months; `-1` is the bump stage.
 * Prompts use {name} which is swapped for the child's name.
 */
import { ageInMonths } from './dates';

type Band = { from: number; to: number; prompts: string[] };

const BANDS: Band[] = [
  {
    from: -1,
    to: -1,
    prompts: [
      "How are you feeling this month, honestly?",
      "What's the bump up to? Kicks, hiccups, midnight dance parties?",
      "What have you bought or been gifted for {name} so far?",
      "Any name ideas you're willing to share (or tease)?",
      "What are you most looking forward to?",
      "Craving anything strange?",
      "What does the nursery look like right now?",
    ],
  },
  {
    from: 0,
    to: 2,
    prompts: [
      "Tell everyone about the day {name} arrived.",
      "Who does {name} look like so far?",
      "What's the best (and the hardest) part of the newborn weeks?",
      "What noises does {name} make?",
      "Where's {name}'s favourite place to nap?",
      "Who's visited, and who held {name} first?",
      "What's one tiny detail you never want to forget?",
    ],
  },
  {
    from: 3,
    to: 5,
    prompts: [
      "What makes {name} laugh?",
      "Has {name} rolled over yet, or are they plotting it?",
      "What's {name}'s favourite song, toy or face to pull?",
      "How's sleep going? Be honest, everyone wants to know.",
      "Any firsts this month?",
      "What does {name} do when they're excited?",
      "What's been your survival trick this month?",
    ],
  },
  {
    from: 6,
    to: 8,
    prompts: [
      "What has {name} tasted for the first time?",
      "Best and worst food reactions this month?",
      "Is {name} sitting up, scooting or on the move?",
      "What does {name} babble about?",
      "Any teeth yet?",
      "Who is {name}'s favourite person right now (apart from you)?",
      "Where did you go together this month?",
    ],
  },
  {
    from: 9,
    to: 11,
    prompts: [
      "Is {name} crawling, cruising or climbing everything?",
      "What's {name}'s current obsession?",
      "Any words, or words-ish?",
      "What game makes {name} giggle every time?",
      "What does {name} wave at?",
      "How are you planning to celebrate the first birthday?",
    ],
  },
  {
    from: 12,
    to: 17,
    prompts: [
      "How did the first birthday go?",
      "First steps: happened, or any day now?",
      "What words does {name} use, and what do they mean?",
      "What's {name}'s signature move?",
      "What's {name} refusing to eat this month?",
      "What would {name} say to their grandparents if they could?",
    ],
  },
  {
    from: 18,
    to: 23,
    prompts: [
      "What's the funniest thing {name} said this month?",
      "What does {name} insist on doing by themselves?",
      "Favourite book right now (and how many times a day)?",
      "What's {name} scared of, and what makes them brave?",
      "Any new friends?",
      "What's the bedtime routine like now?",
    ],
  },
  {
    from: 24,
    to: 35,
    prompts: [
      "What question does {name} keep asking?",
      "What does {name} want to be when they grow up (this week)?",
      "What's {name}'s best dance move?",
      "Tell us about a little conversation you had together.",
      "What's {name} proudest of this month?",
      "Who are {name}'s best friends?",
    ],
  },
  {
    from: 36,
    to: 999,
    prompts: [
      "What did {name} tell you about their day?",
      "What's the best joke {name} has told?",
      "What has {name} learned to do this month?",
      "What does {name} love about their grandparents?",
      "What's {name} excited about next month?",
      "If {name} wrote this update, what would they say?",
    ],
  },
];

const FAMILY_PROMPTS = [
  'What else is happening in the family this month?',
  'One photo that sums up the month, and why?',
  'Anything coming up that the family should know about?',
  'A little thank-you to someone who helped this month?',
];

function bandFor(months: number) {
  return BANDS.find((b) => months >= b.from && months <= b.to) ?? BANDS[BANDS.length - 1];
}

export type Prompt = { id: string; text: string; childId?: string };

/**
 * Pick a small, rotating set of prompts for a child this month. Rotation is
 * deterministic by calendar month so the set is stable all month and changes
 * the next.
 */
export function promptsFor(
  child: { id: string; name: string; dob: string },
  at: Date = new Date(),
  count = 3,
): Prompt[] {
  const dob = new Date(child.dob);
  const months = dob > at ? -1 : ageInMonths(dob, at);
  const band = bandFor(months);
  const seed = at.getFullYear() * 12 + at.getMonth();
  const out: Prompt[] = [];
  for (let i = 0; i < Math.min(count, band.prompts.length); i++) {
    const idx = (seed * 3 + i) % band.prompts.length;
    out.push({
      id: `${child.id}:${band.from}:${idx}`,
      text: band.prompts[idx].replaceAll('{name}', child.name || 'your little one'),
      childId: child.id,
    });
  }
  return out;
}

export function familyPrompt(at: Date = new Date()): Prompt {
  const idx = (at.getFullYear() * 12 + at.getMonth()) % FAMILY_PROMPTS.length;
  return { id: `family:${idx}`, text: FAMILY_PROMPTS[idx] };
}
