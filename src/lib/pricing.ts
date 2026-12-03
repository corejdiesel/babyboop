/**
 * Placeholder prices and limits, matching docs/PLAN.md until Joe settles
 * pricing. Change them here; every screen reads from this file.
 */
export const PRICING = {
  pro: { monthly: '£3.99', yearly: '£29.99' },
  childInbox: { monthly: '£1.99' },
  postEdition: { monthly: '£4.99' },
  trialDays: 30,
} as const;

export const LIMITS = {
  /** Lite: photos per monthly issue. Pro: effectively unlimited. */
  litePhotosPerIssue: 5,
  proPhotosPerIssue: 200,
} as const;

export const photoLimit = (plan: 'lite' | 'pro') => (plan === 'pro' ? LIMITS.proPhotosPerIssue : LIMITS.litePhotosPerIssue);
