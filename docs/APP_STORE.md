# App Store submission checklist (iOS)

Everything Joe needs to submit Baby Boop for review. Items marked **Joe**
need his own Apple account or a decision. Verify every Apple rule against the
linked pages on the day: they change often.

## 1. Before you submit: what must be real (Guideline 2.1, completeness)

App Review rejects apps with placeholder content, broken flows, or features
that pretend to work. Today these are mocked (each is tagged `TODO(real)` in
the code and has a step in `docs/MORNING_RUNBOOK.md`):

| Must be real for v1 | Why | Runbook |
|---|---|---|
| Sign-in and a synced account (Supabase) | Reviewers make an account and expect it to persist | §3 |
| SMS verification of readers | Core flow; reviewers will try to invite someone | §4 |
| Sending the monthly email (and a "send a test issue now" button) | Otherwise the core feature can't be seen | §5 |
| Photo upload and storage (R2) | Core feature | §6 |
| In-App Purchase for Pro (StoreKit) | 3.1.1, see below | §8 |
| Privacy policy + terms live at babyboop.app | Required URLs | §10 |
| Account deletion inside the app | 5.1.1(v) | §3 |

Safe to ship as "coming soon" or hide behind a flag for v1, so they don't
count as broken: the child inbox, the year book, the Post edition, gift codes,
the chip-in pot, video, the writing helper's server fallback, the `/emails`
and `/ops` internal pages (hide them in production builds).

**Encryption copy:** until end-to-end encryption is really on (§7), the app
must not claim it. The Settings "Preview build" banner covers the preview;
for v1 either ship encryption or change the copy to "private, never used
for training" (see AGENTS.md).

## 2. Guideline risks to clear

- **2.1 App completeness.** See the table above. Provide a demo account with
  a seeded circle (Alison, Ava, Leo, Grandma Sue) so the reviewer sees a full
  Library without waiting a month. The `/demo` route already seeds this data;
  in production, gate it behind the review account.
- **4.2 Minimum functionality.** Baby Boop is more than a website wrapper:
  native photo picker, voice and sound recording, share sheet (later), push
  notifications, offline drafts. Make sure at least the picker, recording and
  push are native in v1, and mention them in the review notes.
- **3.1.1 In-App Purchase.** Anything digital unlocked inside the app (Pro,
  the child inbox, video, private albums) must be bought with IAP in the iOS
  app. Rules of thumb:
  - Pro monthly/yearly and the inbox add-on: auto-renewable subscriptions in
    App Store Connect.
  - "Sponsor" and "Gift Pro" bought **inside the iOS app**: IAP
    (non-renewing subscription or consumable gift, see Apple's gifting
    guidance; Apple allows buying IAP for another user only through its own
    gifting mechanics, so the simplest v1 is: in the app, a circle member
    buys a non-renewing "Pro for Ava's family, 12 months" IAP, and the server
    applies it to that circle).
  - Gifts, sponsorship and the chip-in pot bought **on the website** with
    Stripe are fine, but the iOS app must not link or steer to them
    (no "cheaper on the web" buttons) unless you use the StoreKit External
    Purchase Link entitlement where it's offered. The US storefront allows
    external links since 2025; check the current UK rules before relying on it.
  - Gift **codes** redeemed in the app: allowed (like gift cards), as long as
    the code was bought outside the app and the app doesn't point to where.
  - **Physical goods** (year book, prints, Post edition) are not IAP: use
    Stripe (Apple Pay via Stripe is fine) in the app.
- **5.1 Privacy, and data about children.** The app is for parents, not
  children, so choose an adult age rating and not the Kids category. Explain
  in the review notes that children never use or sign in to the app. Ask for
  permissions only when needed (photos, mic, camera) with the strings in
  `app.json`. Account deletion must be in the app. Don't use any third-party
  analytics or ads SDK that tracks (no ATT prompt needed if you don't track).
- **5.1.2 Data use.** The privacy policy must match the App Privacy answers
  below exactly.

## 3. Listing copy (draft)

- **Name (30):** Baby Boop: Family Newsletter
- **Subtitle (30):** Baby updates, once a month
- **Promotional text (170):** One private, beautiful update a month for the
  grandparents. Save photos and little notes as you go; Baby Boop gathers
  them and sends them on the day you choose.
- **Keywords (100):** baby,newsletter,grandparents,family,photos,milestones,journal,private,album,monthly
- **Description:**

  > Their little life, beautifully told.
  >
  > Baby Boop is a private monthly newsletter about your little ones, for the
  > people who love them most. No group chats, no resending photos, no
  > pressure.
  >
  > SAVE AS YOU GO
  > Add a photo, answer a gentle question picked for their age, record a
  > giggle or a voice note. Thirty seconds, whenever you have them.
  >
  > ONE LOVELY ISSUE A MONTH
  > On the day you choose, Baby Boop gathers everything into one beautiful
  > issue and sends it to your circle. They react and comment; you get your
  > evenings back.
  >
  > PRIVATE BY DESIGN
  > Only people you invite, who confirm their phone, can see your photos.
  > Nothing is ever used to train AI.
  >
  > A LIBRARY FOR LIFE
  > Every photo, video and sound, in a folder for each child, with a lifetime
  > timeline from bump to now.
  >
  > FREE, WITH PRO WHEN YOU WANT IT
  > Lite is free forever. Pro (free for your first 6 months) keeps every
  > photo from every month open, adds video and private albums. Anyone in
  > your circle can pay for it.
  >
  > Printed books and a posted edition for the grandparents are available too.

- **Category:** Lifestyle (secondary: Photo & Video)
- **Support URL:** https://babyboop.app/help (TODO: page)
- **Marketing URL:** https://babyboop.app
- **Privacy policy URL:** https://babyboop.app/privacy (built, see `src/content/legal.ts`)
- **Copyright:** 2026 [Company name] Ltd

## 4. Screenshots

Apple's current spec (verify:
[screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)):
iPhone only (`supportsTablet: false`), portrait, 1 to 10 per size, PNG or
JPEG with no transparency. Generated sets are in
`docs/screenshots/app-store/` at **1320 × 2868** (6.9") and **1206 × 2622**
(6.3"), from the demo data:

1. Month: countdown and the question deck
2. Answer inline (voice note to paragraph)
3. Library with child folders and the lifetime slider
4. What Grandma sees (reader issue with reactions)
5. Circle and privacy
6. Time capsule

Add a caption band in Figma/Canva if wanted; the raw screens are already
clean. Regenerate with `node scripts/app-store-shots.js` (needs `npm run
build:web` and a local server; see the script header).

## 5. App Privacy ("nutrition label") answers

Data **linked to the user**, not used for tracking:

| Data type | Collected | Purpose |
|---|---|---|
| Name | Yes | App functionality |
| Email address | Yes | App functionality, customer support |
| Phone number | Yes | App functionality (verification) |
| Photos or videos | Yes* | App functionality |
| Audio data | Yes* | App functionality |
| Other user content (words, comments) | Yes | App functionality |
| Purchase history | Yes | App functionality |
| User ID | Yes | App functionality |
| Product interaction (analytics) | Yes, not linked if you configure PostHog anonymously | Analytics |
| Crash data | Yes, not linked | App functionality |

\*Apple counts end-to-end encrypted data as "not collected" only if you can't
access it. Once E2E is live, photos, videos and audio can be marked **not
collected**. Until then, declare them.

- Tracking: **No.** No ATT prompt.
- Children's data: the parent enters children's first names and dates of
  birth. Declare under "Other user content".

## 6. Age rating

Answer "None" to every content question. User-generated content is shared
only within invited private circles, so declare it, with blocking and
reporting (Remove a reader, Report a comment: TODO small feature). Expected
rating: 4+. Don't select "Made for Kids".

## 7. Export compliance (encryption)

Read: [export compliance documentation](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption).

- **v1 without E2E** (only HTTPS via the OS): `ITSAppUsesNonExemptEncryption
  = NO`. This is what `app.json` sets now.
- **Once E2E ships**: if the encryption uses the OS (CryptoKit on iOS, the
  browser's WebCrypto on web), it stays exempt with no upload. If it uses a
  bundled library (for example `react-native-quick-crypto`, which ships its
  own OpenSSL), Apple treats it as a standard algorithm not provided by the OS:
  set the key to **YES**, answer the questions, and upload the French
  encryption declaration if the app is distributed in France. **Sticking
  point for Joe:** decide CryptoKit native module (exempt, more native work)
  versus bundled library (paperwork). Recommended: CryptoKit via a small Expo
  module.

## 8. Review notes (draft)

> Baby Boop is a private monthly newsletter that parents write about their
> children for invited family. Children never use the app.
>
> Demo account: review@babyboop.app / [password] (TODO). It has a seeded
> circle with two children, six months of moments, and four readers, so you
> can see the Library, the lifetime slider and the reader view straight away.
>
> To see what a grandparent receives: Settings > Send a test issue now, then
> open the email at review-reader@babyboop.app (TODO) or tap Circle > Preview.
>
> Inviting a reader sends a real SMS code. To test without a phone, use
> +44 7700 900000 with code 000000 (review number, server allow-listed: TODO).
>
> Pro is an auto-renewable subscription sold with In-App Purchase. Printed
> books and the posted edition are physical goods.

## 9. What needs Joe's own hands

1. Apple Developer Program membership (organisation, needs a D-U-N-S number
   for the company; £79/year). **Joe**
2. App Store Connect: create the app with bundle ID `app.babyboop`, set the
   SKU, primary language English (UK).
3. Agreements, tax and banking in App Store Connect (required before IAP).
4. Create IAP products: `pro_monthly` (£3.99), `pro_yearly` (£29.99),
   `inbox_monthly` (£1.99), `pro_gift_12m` (non-renewing, £29.99). Prices are
   placeholders from `src/lib/pricing.ts`.
5. Expo account, then `npx eas-cli@latest init` (fills `extra.eas.projectId`
   and `owner` in `app.json`) and `eas credentials` (EAS makes the
   certificates and profiles for you).
6. Domain: buy `babyboop.app` and point it at Vercel (runbook §10).
7. Sign off the privacy policy and terms with a solicitor.

Sources: [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications),
[Apple export compliance documentation](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption),
[App Review Guidelines (UK)](https://developer.apple.com/support/downloads/terms/app-review-guidelines/App-Review-Guidelines-English-UK.pdf).
