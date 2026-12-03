import { giftCard, invite, monthlyIssue, sponsorThanks, trialEndingCircle, trialEndingParent, yearBookReminder, type Email } from './templates';

const blur = (c1: string, c2: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" preserveAspectRatio="none"><defs><filter id="b"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="20" height="20" fill="${c1}"/><circle cx="8" cy="9" r="7" fill="${c2}" filter="url(#b)"/></svg>`)}`;
const SITE = 'https://babyboop-swart.vercel.app';

/** Sample data used by the /emails preview page and `npm run emails`. */
export const SAMPLES: Record<string, Email> = {
  'monthly-issue': monthlyIssue({
    child: 'Ava',
    month: 'December',
    year: 2026,
    ageLine: 'Ava, 6 months',
    from: 'Alison',
    openUrl: `${SITE}/read`,
    sponsoredBy: 'Grandma Sue',
    entries: [
      { prompt: 'What made them laugh this month?', text: 'Ava found her feet this month and will not stop grabbing them. Every nappy change is now a yoga class.', blurredPhotos: [blur('#FBD3E2', '#F59DBF'), blur('#B9DDFB', '#8CC7FF')] },
      { prompt: 'First tastes?', choice: 'Sweet potato 🍠', text: 'Mostly wore it.', blurredPhotos: [blur('#FFF0B3', '#FFDD6B')], sounds: 1 },
      { text: 'First proper bath in the big bath. Splashing level: extreme.', blurredPhotos: [], videos: 1 },
    ],
  }),
  invite: invite({ parent: 'Alison', child: 'Ava', reader: 'Sue', url: `${SITE}/join?via=email`, via: 'email', code: '482 913' }),
  'trial-ending-parent': trialEndingParent({ parent: 'Alison', child: 'Ava', endsOn: '10 June', photosKept: 214, sponsorUrl: `${SITE}/sponsor`, manageUrl: `${SITE}/premium` }),
  'trial-ending-circle': trialEndingCircle({ parent: 'Alison', child: 'Ava', reader: 'Sue', endsOn: '10 June', photosKept: 214, sponsorUrl: `${SITE}/sponsor`, manageUrl: '' }),
  'sponsor-thanks': sponsorThanks({ parent: 'Alison', child: 'Ava', sponsor: 'Grandma Sue', until: 'December 2027' }),
  'year-book': yearBookReminder({ parent: 'Alison', child: 'Ava', months: 11, photos: 380, bookUrl: `${SITE}/book`, price: '£45' }),
  'gift-card': giftCard({ from: 'Grandma Sue', to: 'Alison', gift: 'The First Year', code: 'BOOP-2C4G-G44V', message: 'For Ava’s first year, with all our love', redeemUrl: `${SITE}/redeem` }),
};
