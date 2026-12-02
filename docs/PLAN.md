# Baby Boop: product plan (v0.1)

_Working name. Drafted 2 December 2026 from Joe and Alison's notes. This is a living document: edit freely._

---

## 1. The idea in one paragraph

A monthly newsletter about your baby, written by you, sent to the small circle of people who love them. Parents drop photos and little notes in during the month (straight from the camera roll's share button), answer a couple of age‑appropriate prompts, and on the 1st of the month a beautiful, private update lands in Grandma's inbox. No more sending the same photo to four WhatsApp groups. No pressure to keep everyone updated in real time. And a lasting record of the early years that the parents keep for themselves, and that one day the child can have.

**Positioning:** _"The Raya for babies."_ Cool, exclusive‑feeling, cute, and privacy‑first in an Apple‑like way. Aimed at young new mums in the UK first.

**Core insight:** mums are tired. Every feature should take weight off, not add a chore.

---

## 2. Who it's for

| Who | What they want | What they do in the app |
|---|---|---|
| **Parent (the writer)**, primary target: new mum, 25–35, UK, iPhone‑heavy, on Instagram/TikTok | Keep family in the loop without the admin; document the early years; feel connected, not lonely | Captures moments, answers prompts, approves and sends the monthly issue |
| **Close circle (the readers)**: grandparents, aunts/uncles, godparents, close friends | See the baby grow; feel included; say something nice back | Reads the email, taps through to see photos, reacts and comments |
| **The child (the future owner)** | Years later, a full record of their early life, addressed to them | Receives every issue in their own inbox / time capsule; takes it over when older |

Readers are a mix of tech‑savvy and not (grandparents). Email has to "just work" for them.

---

## 3. Product principles

1. **Low effort beats feature‑rich.** If it takes more than ~10 seconds to add a moment, it won't get used at 3am.
2. **Collect all month, send once.** The newsletter is the product; the app is the drafting desk.
3. **Private by design, and say so plainly.** No images of children used for AI training, ever. No ads. Staff can't browse photos. (See section 6 on what we can honestly claim at each stage.)
4. **Warmth, not a feed.** Reactions and comments flow back to the parent so they feel the love, without turning into another social network to keep up with.
5. **Grandparent‑proof.** Every reader flow must work for someone who only uses email and SMS.

---

## 4. How it works (the core loop)

1. **Set up (5 minutes):** parent creates the family, adds child(ren) with date of birth, picks a send day (default: 1st of the month), invites readers by phone number.
2. **Readers verify once:** each reader gets an SMS invite, verifies their number, and optionally adds an email address (email is confirmed via the SMS‑verified session, so it's double verified).
3. **Capture during the month:** parent shares photos in from the share sheet, jots a line, or answers a prompt (_"What's made Ava laugh this month?"_). Everything lands in this month's draft.
4. **Nudges, not nagging:** a gentle reminder a few days before send day: _"Ava's April issue goes out Friday. 6 moments so far. Want to add a note?"_
5. **Auto‑assembled issue:** the app lays out the month's moments, prompt answers and a "this month" header (age, milestones) into a draft. Parent reviews, tweaks, approves. Or sets it to auto‑send if they don't get round to it.
6. **Delivery:** readers get an email with the text in full and photos as blurred tiles that say _"Tap to see Ava's photos"_. Tapping opens the web app (PWA) on a verified device, where they see the full issue and can react/comment.
7. **Love flows back:** parent gets a cosy summary: _"Grandma and 4 others read April's issue. 12 hearts, 3 comments."_
8. **Year end:** _"Ava's first year"_ compiled automatically, offered as a printed book.

---

## 5. Features

### 5.1 MVP (what we launch with)

Goal of the MVP: prove that parents will send at least 3 issues in a row, and that readers open and react.

**Parent app (iOS + Android)**
- Sign up with phone number (SMS code); Apple / Google sign‑in as an option.
- Family profile with one or more children (name, DOB, profile photo).
- Add a moment: photo(s) + optional text, tagged to a child, auto‑dated.
- **Share‑sheet extension**: share a photo from Photos straight into Baby Boop, optionally add a line, done. (This is core to the "tired mum" promise, so it's in the MVP, not later.)
- Monthly draft view: everything collected this month, reorderable, with a live preview of the email.
- **Age‑appropriate prompts**: a curated library keyed to the child's age in months (0–48 to start), 2–3 per child per month, plus a "family update" prompt. Hand‑written by us, not AI‑generated.
- Scheduling: send day per family; reminder notifications; optional auto‑send.
- Reader management: invite by phone, see who's verified, remove someone.
- Engagement summary per issue (opens, photo views, reactions, comments).

**Reader experience (email + web app)**
- SMS invite → verify number → optional email address confirmed from that session.
- Monthly email: full text, photos shown as ~20×20px blurred tiles with a "tap to view" overlay.
- Web app (PWA, installable to home screen): view issues, full‑res photos, react (a small set of emoji), comment.
- Device remembered after verification; new device requires SMS again.
- One‑tap reactions straight from the email (each emoji is a link), so grandparents can respond without signing in.

**Privacy and trust**
- Encryption in transit and at rest; photos never sent to any AI service; no third‑party ad/tracking pixels on child content.
- Blurred previews generated **on the parent's phone**, so the email never contains a recognisable image.
- Clear, short privacy promise page written in plain English.
- Export everything (photos + issues as PDF) at any time.

**Business basics**
- Free tier, plus one paid tier (see section 8).
- Analytics (product events only, never content).
- "Made with Baby Boop" footer on every email with a referral link (readers are often parents too: this is our cheapest acquisition channel).

### 5.2 Next (3–6 months after launch)

- **Child's own inbox / time capsule** (£1–2/month upsell): every issue is also delivered to the child's address; parents can forward memories in (tickets, letters, scans). Handover when the child is older. _See open decision D5._
- **Private / locked collections** (premium): e.g. a collection only both grandmas can see. All collections are open to the whole circle by default.
- **Video clips** (short, compressed) in issues (premium, because of storage cost).
- **Milestones tracker** (first smile, first steps, first word) that auto‑feeds the issue header.
- **Grandparent gifting**: a grandparent can buy the family a year of premium or the printed book. Grandparents are often the most willing payers.
- **Reader questions → prompts**: readers can submit a question (_"What's her favourite song?"_) that shows up as a prompt for the parent next month. This makes readers contributors, which helps retention (Alison's concern).
- Printed yearbook / "first year" book.
- **Printed "Post edition"**: each monthly issue printed and mailed to a grandparent (~£4.99/month, bought on the web, ideal as a grandparent gift). From the go‑to‑market plan.

### 5.3 Later

- Full end‑to‑end encryption (if not in MVP; see D1).
- Multiple circles (e.g. "close family" gets everything, "friends" gets a lighter edition).
- Co‑parent / partner as joint author.
- Broader "family update" mode for older kids and the whole household (the path beyond the 0–4 niche, see section 9).
- Weekly or fortnightly cadence option.
- Localisation beyond the UK.

### 5.4 Free vs premium (first proposal)

| | Free | Premium (~£3.99/mo or ~£29.99/yr) |
|---|---|---|
| Monthly issue to readers | ✅ | ✅ |
| Children | 1 | Unlimited |
| Readers | Up to 10 | Unlimited |
| Photos per issue | 15 | Unlimited |
| Prompts | ✅ | ✅ + themed prompt packs |
| Share‑sheet capture | ✅ | ✅ |
| Reactions & comments | ✅ | ✅ |
| Private collections | ❌ | ✅ |
| Video | ❌ | ✅ |
| Archive | Last 12 months viewable | Forever |
| Add‑ons | Child inbox (£1–2/mo), printed books (per order) | Same |

Numbers are placeholders to test, not decisions. Letterloop charges about £44/year, which suggests £30–45/year is acceptable for this kind of product.

---

## 6. Privacy and verification model

This is the brand. It needs to be true, not just marketing.

**Verification**
- Every reader verifies a phone number by SMS before they can see any photo.
- Email addresses are only added from inside an SMS‑verified session (double verification), so we never mail photos to an unverified address.
- Each device is remembered after verification; a new device needs a fresh SMS code.
- The parent can see and revoke every reader and device.

**What we can honestly promise from day one**
- Photos of your children are never used to train AI, never shown to advertisers, and never sold.
- Photos are encrypted in storage and only served to verified readers.
- Email previews are blurred on your own phone before upload.
- Staff access to photos is technically restricted and logged (MVP), moving to "technically impossible" with end‑to‑end encryption (see D1).

**What we should _not_ claim until it's built:** "end‑to‑end encrypted" or "even we can't see your photos". If we say it, it has to be literally true, or it becomes the story that sinks the brand.

**UK compliance to plan for:** UK GDPR (children's photos are personal data; we'll need a DPIA), the ICO Children's Code if the child‑inbox feature means children use the service directly, and PECR for marketing emails/SMS. Data hosted in the UK/EU.

---

## 7. Design direction

- **Launch / onboarding:** full‑screen, slowly swirling gradient of baby blue, baby pink and butter yellow taking over the whole screen (think the Threads launch), with a small white rounded card floating on top holding the content.
- **Feel:** soft, cute, confident. Female‑oriented and young, but premium: closer to Glossier or Raya than to a nursery catalogue. Rounded type, generous white space, playful micro‑animations (a "boop" bounce when you add a moment).
- **The email** is the hero surface. It should look like a beautifully typeset little magazine on a phone screen, with the blurred photo tiles feeling intentional and intriguing, not broken.
- **Next step:** a Figma prototype of the four key screens (launch, add moment, monthly draft, reader view) and the email, to test with 5–10 mums before building.

---

## 8. Business model

**Revenue lines**
1. **Premium subscription** (section 5.4).
2. **Child inbox / time capsule** add‑on, £1–2/month. Sticky (years‑long), low cost to run.
3. **Printed books** (first year, each year). High margin, natural annual moment, giftable.
4. **Gifting** by grandparents (premium years, books).
5. **Printed "Post edition"** mailed monthly to grandparents (~£4.99/month, web purchase).

**The CAC problem (Joe's challenge).** Paid Meta ads need to be covered by early revenue. Levers, in order of what we control:
- **Built‑in virality:** every issue reaches ~5–15 readers, and many friends‑of‑parents are expecting or have young kids. A "Made with Baby Boop, start your own" footer and a reader‑to‑parent referral reward could make a large share of sign‑ups free. This is the single biggest lever on blended CAC.
- **Revenue per family, not just per subscriber:** books and gifting monetise readers too, not only the parent.
- **Pregnancy as an entry point:** let parents start in the third trimester ("bump updates") so they're set up before the baby arrives and the chaos starts.
- **Measure before spending:** run small Meta tests against a landing page + waitlist in Phase 0 to get a real cost‑per‑signup before committing.

**Three strategic paths (from the walk), not mutually exclusive:**
1. Improve unit economics so CAC is paid back within the first year.
2. Grow out of the baby niche into a broader family‑update app as the first cohort's kids grow.
3. Run at a loss with growing revenue to raise investment.

Recommendation: start narrow (0–4 years, UK) because it's easier to win and to target on Meta, but design the data model and brand so "children" not "baby" is the core unit (section 9).

---

## 9. Retention and longevity

Alison's concern is right: in Letterloop the readers are also writers, which keeps everyone engaged. Here, only parents write. Ways to address it:

- **Make sending almost effortless:** share‑sheet capture, auto‑assembled draft, auto‑send. A parent who did nothing all month still sends something with a few taps.
- **Make the payoff visible:** reactions and comments come back to the parent; "Grandma read it 3 times" is motivating.
- **Turn readers into light contributors:** reader questions become next month's prompts; readers can add a short "note to Ava" that goes into the child's time capsule.
- **Lock‑in through the archive:** after a year, the app holds the definitive record of the child's early life, and the yearbook makes it tangible.
- **Grow with the child:** prompts mature with age; siblings get added; the issue becomes a family update.
- **Track it:** % of families sending 3+ consecutive issues; % of readers opening; reactions per issue.

---

## 10. Competitors (first pass, needs a proper look)

| Product | What it is | Our angle against it |
|---|---|---|
| **Letterloop** | Group newsletter where everyone answers questions; friends‑focused | Parent‑authored, child‑focused, prompts by child's age, privacy‑first |
| **Tinybeans** (US) | Private family photo album + feed | Monthly curated issue instead of a feed to keep up with; email‑first for grandparents |
| **FamilyAlbum** (Japan, big globally, free) | Free unlimited photo sharing to family | Narrative and writing, not a photo dump; premium design; the newsletter format |
| **Qeepsake** (US) | Text‑prompt baby journal, prints books | Sends to family, not just a private journal |
| Online baby journals / baby books | Private record keeping | Social: shared with the people who matter |

FamilyAlbum and Tinybeans are the closest and both are well funded, so the differentiation has to be the **newsletter format + effortless capture + design + verifiable privacy**, not "private photo sharing" on its own. Alison is not aware of a UK‑based player doing the newsletter format; worth validating.

---

## 11. Suggested tech approach

| Layer | Suggestion | Why |
|---|---|---|
| Parent app | **React Native with Expo** (iOS + Android from one codebase) | A real share‑sheet extension needs a native app on iOS; Expo supports share extensions via config plugins |
| Reader app | **Web app / PWA** (Next.js) | Grandparents shouldn't have to install anything; works from the email link; can be added to the home screen |
| Backend | **Supabase** (Postgres, auth with phone OTP, storage, edge functions) _or_ Postgres (Neon) + Cloudflare Workers | Fast to build, row‑level security for "who can see which family", UK/EU regions |
| Photo storage | Supabase Storage or **Cloudflare R2** | R2 has no egress fees, which matters when every issue fans out photos to many readers |
| SMS verification | Twilio Verify (or similar) | Reliable UK delivery; one verification per device keeps cost low |
| Email | Postmark or Resend | Strong deliverability for transactional email; the newsletter must land in the inbox, not Promotions/spam |
| Payments | RevenueCat (in‑app) + Stripe (web, for grandparent gifting and books) | Apple/Google require in‑app purchase for digital subscriptions in the app; gifting from the web avoids their cut |
| Encryption | libsodium on device | Needed for the end‑to‑end option in D1 |
| Analytics | PostHog (EU cloud) | Product analytics with no content, EU data residency |
| Print | A print‑on‑demand photo book API | Later phase |

Everything in this table is a suggestion to confirm. Several of these are already connected to Joe's accounts (Supabase, Neon, Cloudflare, Vercel, PostHog), so there's little setup cost.

**Data model sketch:** `family` → `child` (DOB) → `moment` (photo/text, child tags, month) → `issue` (month, status: draft/scheduled/sent) → `reader` (phone, email, verified devices, collections they can access) → `reaction` / `comment`. `prompt` library keyed by age range. `collection` with visibility (open / restricted to listed readers).

---

## 12. Phases

**Phase 0: Validate (2–4 weeks)**
- Pick the name; check domain + UK trademark (see D6).
- Landing page with the swirl design + waitlist; small Meta ad test to get a real cost per signup.
- 8–10 short interviews with new mums (and a few grandparents).
- Figma prototype of the key screens + email.
- Write the first prompt library (0–24 months).

**Phase 1: MVP (roughly 8–12 weeks of build)**
- Everything in 5.1. Private beta with 20–50 families from the waitlist.
- Success = most beta families send 3 issues in a row; readers open and react.

**Phase 2: Monetise (months 4–6)**
- Premium tier live; grandparent gifting; child inbox / time capsule; private collections; video.
- First printed "first year" books.

**Phase 3: Grow (6 months +)**
- End‑to‑end encryption (if not already), multiple circles, co‑parents.
- Referral programme tuned; scale Meta spend once payback is understood.
- Start the "whole family" expansion as the first cohort's children reach 2–3.

---

## 13. Open decisions

These need Joe and Alison's call. Each has a recommendation, not a final answer.

**D1. How far to go with encryption in the MVP?**
True end‑to‑end encryption (only the family's verified devices can decrypt photos) is possible: blurred previews are made on the phone, and each new reader device gets the family key after the parent approves them. But it rules out some things: full photos straight into email inboxes, server‑side features like auto‑made books (these would need an explicit, one‑off "unlock for printing" step), and it makes "I lost my phone" recovery harder.
- _Option A:_ Ship E2EE from day one. Strongest brand promise; slower build; parent must approve each new reader device.
- _Option B (recommended):_ Ship strong encryption at rest + strict access controls + honest wording in the MVP, and architect for E2EE in Phase 3.
- _Option C:_ No E2EE ever; rely on policy. Weakest fit with the brand.

**D2. Photos in the email: blurred tiles or full images after verification?**
- _Recommended:_ blurred tiles + tap to view. Keeps photos out of inboxes (which are forwarded, synced and scanned), gives us per‑reader engagement data and delivery confirmation, and is the only option compatible with E2EE. Risk: some grandparents find the tap‑through confusing, so the web view must be instant (no password, device remembered).
- _Alternative:_ full images inline once a reader is double verified. Easier for grandparents, but breaks the privacy promise once the email leaves our hands.

**D3. Native app vs PWA for parents?**
The share‑sheet extension (a core "low effort" feature) needs a native app on iOS; Android PWAs can receive shares but iOS PWAs cannot. Recommended: native (Expo) for parents, PWA for readers.

**D4. Verification method for readers.**
Recommended: phone number by SMS for everyone (as Joe suggested), with email only added after SMS. Meta/Apple/Google sign‑in as optional extras, not requirements, since not every grandparent has them.

**D5. Child email address: real mailbox or time capsule?**
A full email account for a baby raises questions: running real mailboxes (spam, abuse, deliverability), UK rules on children's accounts, and what happens to the address if the company closes. Recommended: start as a **time‑capsule inbox** on our domain (receives issues and forwarded memories, can't send) with a guaranteed export and a handover process; consider a real mailbox later.

**D6. Name.**
"Baby Boop" is the working name. It's fun but narrows us to babies. Shortlist from earlier: Little Chapters (fits the sequential "chapters" idea and stretches to older kids), Boop, First Pages, Tiny Dispatch. Needs domain + UK trademark checks before committing.

**D7. Pricing model.**
Freemium (recommended, as above) vs fully free with only upsells (child inbox, books, gifting). Fully free is easier to grow but makes covering Meta CAC harder early on.

**D8. Platform order.**
Build iOS and Android together with Expo, but test and launch on iOS first? Recommended: yes, since the target audience skews iPhone in the UK and iOS share extensions are the harder part.

**D9. Use of AI anywhere.**
The promise is "child images never touch AI." Do we use AI for text at all (e.g. tidying up a parent's notes into a nicer issue intro)? Recommended: not in the MVP; if added later, text only, opt‑in, and clearly labelled.

---

## 14. What to measure

- **Activation:** % of new families who invite ≥2 readers and send their first issue.
- **Retention:** % sending 3 consecutive issues; % still sending at month 6 and 12.
- **Reader engagement:** open rate, photo tap‑through rate, reactions/comments per issue.
- **Virality:** sign‑ups that came from a reader footer / referral.
- **Money:** CAC by channel, trial→paid conversion, ARPU per family (including books and gifts), payback period.

---

## 15. Immediate next steps

1. Joe + Alison review this plan and answer the open decisions (especially D1, D2, D5, D6).
2. Decide the name; check domains and trademarks.
3. Figma prototype + landing page with waitlist.
4. Set up the repo structure (Expo app, web app, backend) once D1/D3 are settled.
