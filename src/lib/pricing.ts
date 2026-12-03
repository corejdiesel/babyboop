/**
 * Placeholder prices and limits, matching docs/PLAN.md until Joe settles
 * pricing. Change them here; every screen and email reads from this file.
 * Nothing here takes money: checkout is mocked until Stripe is set up.
 */
export const PRICING = {
  pro: { monthly: '£3.99', yearly: '£29.99' },
  childInbox: { monthly: '£1.99' },
  postEdition: { monthly: '£4.99' },
  yearBook: { hardback: '£45', proPrice: '£36' },
  /** Every new family gets Pro free for this long, then drops to Lite unless someone pays. */
  trialMonths: 6,
} as const;

export const trialLabel = `${PRICING.trialMonths} months`;

export const LIMITS = {
  /** Lite: photos per monthly issue. Pro: effectively unlimited. */
  litePhotosPerIssue: 5,
  proPhotosPerIssue: 200,
} as const;

export const photoLimit = (plan: 'lite' | 'pro') => (plan === 'pro' ? LIMITS.proPhotosPerIssue : LIMITS.litePhotosPerIssue);

export type GiftId = 'first-year' | 'first-year-book' | 'grandparent-bundle' | 'chip-in';

export type Gift = {
  id: GiftId;
  name: string;
  price: string;
  /** Pence, for the mocked checkout and the chip-in pot. */
  pence: number;
  blurb: string;
  includes: string[];
  proMonths: number;
};

/** Gifts anyone can buy for a family (placeholder prices). */
export const GIFTS: Gift[] = [
  {
    id: 'first-year',
    name: 'The First Year',
    price: '£39',
    pence: 3900,
    blurb: 'Twelve months of Pro for a new family.',
    includes: ['12 months of Pro', 'Every photo and video, all time', 'Private albums'],
    proMonths: 12,
  },
  {
    id: 'first-year-book',
    name: 'First Year + Book',
    price: '£69',
    pence: 6900,
    blurb: 'A year of Pro, then the whole year printed as a hardback.',
    includes: ['12 months of Pro', 'A hardback year book, posted', 'Free UK delivery'],
    proMonths: 12,
  },
  {
    id: 'grandparent-bundle',
    name: 'Grandparent Bundle',
    price: '£119',
    pence: 11900,
    blurb: 'Pro, the book, and the Post edition through their letterbox.',
    includes: ['12 months of Pro', 'A hardback year book', '12 printed issues, posted monthly'],
    proMonths: 12,
  },
];

export const CHIP_IN = { id: 'chip-in' as const, name: 'Chip in together', suggested: [500, 1000, 2000], goalPence: 3900 };

export const pounds = (pence: number) => `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`;
