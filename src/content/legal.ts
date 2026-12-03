/**
 * DRAFT privacy policy and terms for babyboop.app. Written in plain English to
 * match the product. TODO(real): have a UK solicitor review before launch, and
 * fill in the bracketed company details. Apple requires a working privacy
 * policy URL in App Store Connect: https://babyboop.app/privacy
 */
export type LegalDoc = { title: string; updated: string; intro: string; sections: [string, string][] };

const COMPANY = '[Company name] Ltd, [registered address], company number [00000000]';
const CONTACT = 'privacy@babyboop.app';

export const PRIVACY: LegalDoc = {
  title: 'Privacy policy',
  updated: '3 December 2026 (draft)',
  intro:
    'Baby Boop is a private monthly newsletter about your children for the people you choose. Their privacy is the whole point. This policy explains what we collect, why, and the choices you have.',
  sections: [
    ['Who we are', `Baby Boop is run by ${COMPANY}. We are the data controller for the information described here. Contact us any time at ${CONTACT}.`],
    [
      'Photos, videos and sounds',
      'These are end-to-end encrypted on your phone before they are uploaded. We store only the encrypted files and cannot open them. Only devices that you, or people you approve, have verified hold the keys. We never use them to train AI, and we never sell them.',
    ],
    [
      'Words and transcripts',
      'The things you write, and transcripts of voice notes, are encrypted in storage and in transit. Our servers can read them so that we can lay out your issue, send emails, search, print books, and (only if you switch it on) run the writing helper. They are never used to train AI models and never sold.',
    ],
    [
      'Information about your children',
      'You give us your children’s first names and dates of birth (or due dates) so we can suggest questions that fit their age. You can change or delete these at any time. We do not create accounts for children. If you add a child’s own inbox, it receives updates only and stays under your control until you hand it over.',
    ],
    [
      'Your circle',
      'When you invite someone we store their name, relationship, and the phone number or email address you give us, so we can send them your updates and verify their device. We send them a one-time code by text to confirm their phone. We record when they open an issue so you can see who has seen it, and so we can resend it if they missed it.',
    ],
    ['Payments', 'Payments are handled by Apple (in the app) or Stripe (on the web). We never see your full card number. We keep a record of what was bought and by whom, so the family can see who sponsored Pro or sent a gift.'],
    [
      'The writing helper',
      'Off by default. When on, it runs on your phone where your phone supports it. Otherwise your words (never photos or sounds) are sent to our server and to an AI provider under a contract that forbids storing or training on them.',
    ],
    ['Printing', 'When you set up, you agree that verified circle members may save photos and order prints or posted issues. Printing partners receive only the pages being printed, delete them after delivery, and may not use them for anything else. You can switch printing off for everyone, or for one person, in Settings.'],
    ['Analytics', 'We use privacy-friendly product analytics to understand which features are used. Analytics never include photos, sounds, words or children’s names.'],
    ['How long we keep things', 'For as long as your account is open. If you delete your account we delete everything within 30 days, except records we must keep by law (such as payment records). Encrypted backups expire within a further 30 days.'],
    ['Where your data lives', 'In the UK and EU. Where a provider processes data elsewhere, we use the UK International Data Transfer Agreement or equivalent safeguards.'],
    ['Your rights', `Under UK GDPR you can access, correct, export, restrict or delete your data, and object to how we use it. Export everything from Settings, or email ${CONTACT}. You can also complain to the Information Commissioner’s Office (ico.org.uk).`],
    ['Children using Baby Boop', 'Baby Boop is for adults. We do not knowingly collect information from children under 13. Circle members must be adults invited by a parent.'],
    ['Changes', 'If we change this policy in a way that matters, we will tell you in the app and by email before it takes effect.'],
  ],
};

export const TERMS: LegalDoc = {
  title: 'Terms',
  updated: '3 December 2026 (draft)',
  intro: 'These terms are the agreement between you and Baby Boop. We have tried to keep them short and fair.',
  sections: [
    ['The service', `Baby Boop is provided by ${COMPANY}. It lets parents save moments about their children and send a private monthly newsletter to people they choose.`],
    ['Your account', 'You must be 18 or over to create a circle. Keep your recovery code safe: because photos are end-to-end encrypted, we cannot recover them without one of your devices or that code.'],
    ['Your content', 'You own everything you add. You give us only the permission we need to store it, lay it out, deliver it to your circle and, if you or your circle order them, print it. Only add things you have the right to share.'],
    ['Your circle and printing', 'By starting a circle you agree that verified members may view, save and order prints or posted issues of what you share, unless you switch printing off in Settings. You are responsible for who you invite.'],
    ['Plans and payments', 'Lite is free. Pro is a subscription that renews until cancelled. Anyone in your circle may pay for Pro or buy a gift for your family. Subscriptions bought in the app are managed by Apple or Google; on the web, by Stripe. Gift codes are valid for 24 months and are not exchangeable for cash.'],
    ['Free trial', 'New families get Pro free for 6 months. When it ends you move to Lite unless someone pays. Nothing is deleted.'],
    ['Cancelling', 'You can cancel any time. You keep Pro until the end of the period you paid for. You can export everything and delete your account from Settings.'],
    ['Acceptable use', 'Do not use Baby Boop to share anything illegal, harmful, or that you do not have the right to share, or to try to access other people’s circles.'],
    ['Our liability', 'We work hard to keep Baby Boop running and your memories safe, but we cannot promise it will always be available. Nothing in these terms limits your statutory rights as a consumer.'],
    ['Law', 'These terms are governed by the law of England and Wales.'],
    ['Contact', 'hello@babyboop.app'],
  ],
};
