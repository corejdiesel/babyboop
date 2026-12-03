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
5. **Grandparent‑proof.** Every reader flow must work for someone who only uses email (plus a one‑off text to join).

---

## 4. How it works (the core loop)

1. **Set up (5 minutes):** parent creates the family, adds child(ren) with date of birth, picks a send day (default: 1st of the month), invites readers by phone number.
2. **Readers verify once:** the parent invites each reader by email or phone. Confirming their phone number by SMS is what admits them to the circle. They then add the email address their monthly updates will go to (confirmed from that SMS‑verified session, so it's double verified).
3. **Capture during the month:** parent shares photos in from the share sheet, jots a line, or answers a prompt (_"What's made Ava laugh this month?"_). Everything lands in this month's draft.
4. **Nudges, not nagging:** a gentle reminder a few days before send day: _"Ava's April issue goes out Friday. 6 moments so far. Want to add a note?"_
5. **Auto‑assembled issue:** the app lays out the month's moments, prompt answers and a "this month" header (age, milestones) into a draft. Parent reviews, tweaks, approves. Or sets it to auto‑send if they don't get round to it.
6. **Delivery:** readers get an email with the text in full and photos as blurred tiles that say _"Photos are encrypted on Baby Boop. Tap to view."_ Tapping opens the web app (PWA) on a verified device, where they see the full issue and can react/comment.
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
- **Age‑appropriate prompts**: a curated library keyed to the child's age in months (0–48 to start), 2–3 per child per month, plus a "family update" prompt. Hand‑written by us. Answered by typing or by voice. See 5.5 for the experience and sample questions.
- Scheduling: send day per family; reminder notifications; optional auto‑send.
- Reader management: invite by email or phone, see who's verified and who hasn't added an email yet, remove someone.
- Engagement summary per issue (opens, photo views, reactions, comments).
- **Library:** one folder per child, plus a "Together" folder when there are several children; each child's albums (collections) live inside their folder. Circle members see the same library, minus any private albums they're not in.
- **Lifetime slider:** a ribbon in the Library (and later the child's time capsule) that you drag from the bump stage to today, month by month.

**Reader experience (email + web app)**
- Invite by email or SMS → verify phone number by SMS (this admits them to the circle) → add an email address, confirmed from that session.
- **Delivery is by email only** (see section 6). Texts are used only for one‑off joining and verification codes.
- Monthly email: full text, photos shown as ~20×20px blurred tiles with the overlay _"Photos are encrypted on Baby Boop. Tap to view."_ The line doubles as a trust signal.
- Web app (PWA, installable to home screen): view issues, full‑res photos, react (a small set of emoji), comment.
- Device remembered after verification; new device requires SMS again.
- One‑tap reactions straight from the email (each emoji is a link), so grandparents can respond without signing in.

**Privacy and trust**
- **End‑to‑end encryption of photos from day one** (agreed, see section 6): photos are encrypted on the parent's phone before upload; our servers only ever store scrambled files.
- Recovery code (and optional family backup key) set up during onboarding, so a lost phone doesn't mean lost photos.
- Minimal data collection, no ad trackers anywhere, UK/EU hosting, photos never sent to any AI service.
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

- Multiple circles (e.g. "close family" gets everything, "friends" gets a lighter edition).
- Co‑parent / partner as joint author.
- Broader "family update" mode for older kids and the whole household (the path beyond the 0–4 niche, see section 9).
- Weekly or fortnightly cadence option.
- Localisation beyond the UK.

### 5.4 Free vs Pro (decided by Joe, 3 December 2026)

**"Free forever, with a 6‑month Pro trial."** No card needed to start. The trial never ends before the baby's 3‑month issue has gone out. Full detail and reasoning are in [GO‑TO‑MARKET.md](GO-TO-MARKET.md), sections 4.2–4.3.

| | Lite (free) | Pro (£3.99/mo or £29.99/yr) |
|---|---|---|
| Monthly issue keeps sending | ✅ | ✅ |
| Children | 1 | Unlimited |
| Readers | Everyone already invited stays; new invites capped at 6 readers in total | Unlimited |
| Media | Photos only, 5 per issue, no video or audio | Unlimited photos, recorded sounds, video (up to 3 min per issue, clips up to 60s, compressed on the phone to ~720p) |
| Photo resolution for readers | Standard | Full |
| Archive | Last 3 months in full. For each older month, one photo stays visible and the rest show as blurred tiles with a lock icon; text stays readable (see below). Nothing ever deleted; export always free for the parent | Everything, forever |
| Prompts | 1 per issue | Full deck (5.5) |
| AI helper | ❌ | ✅ |
| Templates | One plain template | All |
| Private collections | ❌ | ✅ |
| Footer for readers | Gentle _"Sent with Lite. Sponsor Ava's newsletter"_ note | None |

**Lite archive rule (Joe, 3 December 2026).** For every month older than 3 months, one photo stays visible and the rest are locked behind blurred tiles with a lock icon. The visible photo is picked from a fixed seed (family ID + month, choosing by photo ID), so it's always the same one and doesn't reshuffle. Text always stays readable. Pro unlocks everything, and anyone in the circle can pay for it. With end‑to‑end encryption, the server can't see photos but does know photo IDs, so it enforces the lock by serving only the encrypted thumbnail for locked photos, not the full‑size file. The viewer's device does the decrypting as usual. Export of everything stays free for the parent.

**End of trial.** 7 days before it ends, two emails go out together:
- **To the parent:** pay myself, let the family sponsor it, or switch to Lite.
- **To the circle:** an invitation to sponsor. This is on by default, and the parent can switch it off. The first person to pay covers Pro; anyone else is offered add‑ons (books, Post edition, child inbox).

Add‑ons sold separately on both plans: child inbox / time capsule (£1–2/mo), printed books, Post edition (~£4.99/mo).

### 5.5 Prompts: how parents pick and answer questions

**The experience (recommended)**
- **Answer right on the card, no tapping in** (Joe, 3 December 2026). Each card shows the question at the top and the answer area directly underneath, so the parent can start answering straight away. The answer types are:
  - **Text:** type straight into the box.
  - **Photo:** pick from the camera roll or take one. End‑to‑end encrypted like every photo.
  - **Multiple choice:** some questions offer quick taps, e.g. _"Sleep this month: 😴 dream / 😐 so‑so / 😵 survival mode"_, with an optional line of text.
  - **Voice note:** hold the mic and talk. It's transcribed **on the phone** (Apple's and Google's built‑in on‑device speech recognition) into editable text.
  - **Recorded sounds:** capture the giggle, the babble, the first "mama" as an audio clip that plays in the issue. Audio of the child is treated like photos: **end‑to‑end encrypted**, and blurred/hidden in the email behind "tap to listen".
- **A swipeable deck to choose what to answer.** Each month the parent gets about 8 of these cards per child, picked for the child's age that month. Swipe left to skip a question, answer inline on the ones they like, and 2–3 answered cards make a full issue.
- **"Browse all" as a calmer option.** A scrollable list grouped by theme (firsts, funny moments, food, sleep, personality, family, letters to the child), with the same inline answer area on each question.
- **Tidy‑up help (opt‑in).** Turn a rambling voice note into a couple of warm sentences, or suggest a follow‑up question. Text only, never photos or audio. **Where it runs (Joe, 3 December 2026):** the app checks whether the phone can run a model itself (iOS: Apple Intelligence / Foundation Models available; Android: Gemini Nano via AICore; web: WebGPU) and uses it if so. If not, it automatically falls back to a server‑side text model from a provider contracted for no training and no retention. A small line tells the parent which is used, e.g. _"Tidied on your phone"_ or _"Tidied securely by our AI partner. Text only, never stored or used for training."_
- **Readers' questions** (later phase) appear in the deck with a "from Grandma" tag.
- **Skip is fine.** No streaks, no guilt. If nothing's answered, the issue still goes out with photos and a "this month" header.

**Sample questions** (draft; the real library would have 20–40 per band)

| Age | Sample questions |
|---|---|
| **0–3 months** | What's the first thing you notice when you look at them? · Who do people say they look like? · What's the sound that settles them fastest? · Describe the night you'll always remember. · What's one thing you wish you'd known before they arrived? |
| **3–6 months** | What made them laugh for the first time? · What's their favourite thing to stare at? · Which nickname has stuck, and where did it come from? · What does a good day look like right now? |
| **6–12 months** | What was the first food they loved, and the first they spat out? · How are they getting around: rolling, crawling, bum‑shuffling? · What's their current "party trick"? · Who gets the biggest smile when they walk in? |
| **12–18 months** | What were their first steps like, and who saw them? · What's the word they say the most? · What toy goes everywhere with them? · What are they into this month? |
| **18–24 months** | What new word surprised you? · How do they show they love someone? · What's the funniest misunderstanding this month? · What do they say "no" to the most? |
| **2–3 years** | What question do they keep asking? · Describe their current favourite song and the dance that goes with it. · What do they want to be, today? · Who's their best friend at nursery? |
| **3–4 years** | What's the funniest thing they've said this month? · What are they proud of being able to do on their own? · If they could have any animal as a pet, what would it be and why? · What do you want them to know about this age when they're older? |
| **Family update** (every month) | What's been the highlight of the month for all of you? · What's one thing you're grateful for right now? · Anything coming up next month you're excited about? |
| **Letter to the child** (occasional, for the time capsule) | What do you hope they'll remember about this year? · What's something about them right now you never want to forget? |

---

## 6. Privacy and verification model

This is the brand. It needs to be true, not just marketing.

**Invites, verification and delivery (decided by Joe, 3 December 2026)**
- **Invite by email or phone, with three trust tiers** (Joe, 3 December 2026). How someone is invited decides how much checking they need:

  | Tier | How they're invited | What admits them | Notes |
  |---|---|---|---|
  | **1. Personal text invite** | Parent enters their number; we text a unique link | Opening the link counts as phone‑verified, with no separate code | Link is single‑use, tied to that number, and expires after a few days. The text says _"This link works once. Please don't forward it."_ As a light extra check on first open, ask them to confirm the last 3–4 digits of their number. This is a deterrent rather than proof, since a forwarded link usually goes to someone who knows the number. Saves the verification text on the most common path. |
  | **2. Personal email invite** | Parent enters their email | SMS code to their phone, as before | Email alone never admits anyone. |
  | **3. Shareable link** (e.g. posted on Instagram or sent in a group chat) | Person taps the link and requests to join | SMS code, **then the parent approves** them | The only tier with manual approval, because we can't know who they are. The parent sees their name and number before saying yes. |

- **Once admitted, device access is automatic** (see the encryption section below). The parent is notified and can revoke anyone.
- **Updates go by email only (Joe, 3 December 2026).** No "your update has arrived" texts and no SMS fallback; texts are used only for one‑off joining and verification codes, which keeps SMS cost close to zero. Email addresses are only added from inside a phone‑verified session (double verification).
- **Readers without an email** are asked for one when they join, and the parent sees who's missing so they can help (e.g. set Grandad up with an address). If they've installed the web app to their home screen, they also get a push notification when the issue lands.
- **Re‑engagement without SMS.** For each reader we track opens, taps through to photos and reactions. If someone goes quiet, we try, in order:
  - **Subject lines that pull:** the child's name and a hook from the issue, e.g. _"Ava's first steps (and a very messy birthday)"_, A/B tested.
  - **Push notifications** for readers who installed the web app and for parents in the native app.
  - **A gentle resend** a few days later to non‑openers with a different subject line.
  - **A nudge from the parent:** a one‑tap "Grandma hasn't seen April's issue yet. Send her a reminder?" that the parent can forward over WhatsApp themselves (free to us, and more personal).
  - **Deliverability checks:** if a reader never opens, flag a possible spam‑folder problem to the parent and show "how to add us to your contacts".
  - **Reactions in the email:** one‑tap emoji links so even non‑clickers show up as engaged.
- Each device is remembered after verification; a new device needs a fresh one‑off code.
- The parent can see and revoke every reader and device, and see how each reader gets their updates.

**Encryption: agreed approach (decided by Joe, 3 December 2026)**

Photos are end‑to‑end encrypted from launch. This is the headline promise: _only your family can ever see these photos, not even us._

- **Encrypted on the parent's phone.** Each photo is encrypted on the device before upload. The servers only ever hold scrambled files and can't open them.
- **Keys live only on verified devices in the circle.** A reader verifies by SMS once; that phone or browser then gets its own device key. The family's photo key is shared to the new device, encrypted to that device's key, by a family member's app (automatically in the background, with the parent able to see and revoke every device). Staff never hold a key.
- **Blurred previews made on the phone.** The ~20×20px preview for the email is generated on the parent's device, so the email never contains a recognisable image. The overlay says _"Photos are encrypted on Baby Boop. Tap to view."_
- **Recovery.** Because we can't recover keys for anyone, onboarding sets up a recovery code (written down or saved to the password manager) and, optionally, a family backup key held by a second trusted adult (e.g. the other parent). Without either, losing every device means losing the photos; the app must say this plainly.
- **Standing consent to see, save and print (Joe, 3 December 2026).** When a parent sets up the family, they agree that anyone in their circle can see the photos, save them, and order prints, books or posted issues. There is no per‑issue tap. This is shown as a clear, plain‑English screen during onboarding (not buried in the terms), e.g. _"Everyone you invite can see, save and print your photos. You can turn off printing for anyone in Settings."_
  - **How a print works with encryption:** the ordering device (parent or circle member) already holds the keys, so it decrypts the chosen photos and sends them straight to the print partner for that order only. The print partner deletes them after printing. Our servers still never hold an unlocked photo.
  - **Safety valve:** an "Allow printing" toggle per circle and per person in Settings, plus a notification to the parent whenever someone orders a print.
- **Photo‑based smart features run on the phone only.** Anything like picking the best photos or photo search has to run on the device. Nothing server‑side ever sees a photo.
- **Text is private but not end‑to‑end encrypted (Joe, 3 December 2026).** Photos are the sensitive part. The words parents write (captions, prompt answers, comments) are encrypted in transit and in storage, access is restricted and logged, and they are never used to train AI. Not being end‑to‑end encrypted means text can power the issue email (full text in the inbox), search, and an opt‑in AI helper that tidies voice notes and suggests prompts. Voice notes are transcribed on the phone; any audio clip that is kept (e.g. a recorded giggle) is end‑to‑end encrypted like photos.
- **Minimal data, no trackers.** Collect only what the service needs, no ad or tracking pixels anywhere, UK/EU hosting, and a public plain‑English promise that photos are never used for AI or ads.

**What we can then honestly promise**
- _"Your photos and recordings are end‑to‑end encrypted, except when you or your circle order prints. Your words are private and never used to train AI."_
- Photos of your children are end‑to‑end encrypted. Only devices you've let into your circle can see them. Not even Baby Boop staff can.
- We must not say "everything is end‑to‑end encrypted": text isn't, and the promise has to be literally true.
- They are never used to train AI, never shown to advertisers, and never sold.

**Honest public wording:** _"End‑to‑end encrypted, except when you or your circle order prints."_ Saving a photo on a circle member's device also takes it outside our encryption, which the onboarding screen should say.

**Trade‑offs we're accepting:** an estimated 20–30% more build time up front, trickier support (lost‑device cases), no full photos in emails, and no server‑side "smart" features. Hosting and storage cost about the same.

**Device access (decided by Joe, 3 December 2026):** automatic. Passing SMS verification is what admits a reader to the circle, so their device gets its key straight away, with no manual approval. The parent is notified and can revoke any reader or device in one tap.

**UK compliance to plan for:** UK GDPR (children's photos are personal data; we'll need a DPIA), the ICO Children's Code if the child‑inbox feature means children use the service directly, and PECR for marketing emails. Data hosted in the UK/EU.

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
| Photo, audio and video storage | **Cloudflare R2** behind a custom domain with Cloudflare's cache | No egress fees (storage about $0.015/GB‑month), which matters when every issue fans out to many readers. See "Video streaming" below |
| SMS | Twilio Verify (or similar) | One‑off joining links and verification codes only; no update texts, so cost stays small |
| Email | Postmark or Resend | Strong deliverability for transactional email; the newsletter must land in the inbox, not Promotions/spam |
| Payments | RevenueCat (in‑app) + Stripe (web, for grandparent gifting and books) | Apple/Google require in‑app purchase for digital subscriptions in the app; gifting from the web avoids their cut |
| Encryption | libsodium on device (parent app and reader PWA) | End‑to‑end encryption of photos (agreed, section 6); keys stored in the iOS Keychain / Android Keystore, and non‑extractable WebCrypto keys in the browser |
| Analytics | PostHog (EU cloud) | Product analytics with no content, EU data residency |
| Print | A print‑on‑demand photo book API | Later phase |

Everything in this table is a suggestion to confirm. Several of these are already connected to Joe's accounts (Supabase, Neon, Cloudflare, Vercel, PostHog), so there's little setup cost.

**Photo storage tiers.** The phone makes these before upload, and every copy is end‑to‑end encrypted:
- **Display copy:** about 1,200px on the long edge, ~200KB, in standard R2. Used in the app, the web app and the Library.
- **Print master:** about 3,500px on the long edge, ~1–2MB, in R2 Infrequent Access (about $0.01/GB‑month, with a small retrieval fee and a 30‑day minimum). Enough for a sharp A4 print at 300dpi, and only read when someone orders prints or a book.
- **Print masters are kept indefinitely (Joe, 3 December 2026)**, so a print or book ordered years later is still sharp. Losing print quality isn't worth the reputational risk.
  - **Watch the cost instead:** a monthly storage‑cost line on the internal dashboard (R2 usage by tier), an alert if storage passes a set budget (e.g. £100/month to start), and a review of the numbers each quarter.
  - **Fallback levers if costs grow:** expire masters after 13 months for Lite only (with a "first‑year book" reminder at months 11–12 and a print‑quality label on older photos), or make "keep print‑quality photos forever" a Pro perk.
- **Blurred preview:** ~20×20px for emails and locked Lite tiles.
- **Originals are not kept** (12–48MP phone files are overkill). "Keep your originals" could be a later Pro perk if parents ask for it.

Rough cost: 1,000 families adding 50 photos a month is about 75GB a month of new storage, well under $1 a month.

**Video streaming (Pro).** Video is streamed in small pieces, not downloaded whole, and stays end‑to‑end encrypted. Hosted video services such as Bunny Stream and Cloudflare Stream can't be used, because they need to see the video to transcode it. So the phone does that work:
1. **Transcode on the phone** to about 720p (H.264 for widest playback; HEVC where supported), plus an optional 360p version for slow connections. Done in the background after the parent adds the clip, since it takes time and battery.
2. **Cut into HLS chunks** of about 2–4 seconds (fMP4 segments plus a playlist).
3. **Encrypt each chunk** (AES‑GCM per segment, or HLS AES‑128/SAMPLE‑AES) with a content key that's wrapped for the circle's devices, like photo keys.
4. **Upload chunks + playlist to R2**, served through Cloudflare's cache on our own domain. Serving video from R2 this way is within Cloudflare's terms.
5. **Playback:** the player fetches chunks one by one as the video plays and decrypts them on the fly. The key comes from the viewer's own device, never from our server: hls.js with a custom key loader on the web (works in Safari on iOS 17.1+ via Managed Media Source), an AVAssetResourceLoader delegate on iOS, and an ExoPlayer DataSource on Android.

Trade‑offs: no server‑side adaptive bitrate beyond the 720p/360p versions the phone makes; transcoding needs to be resumable if the app is closed; clip length is capped (60s clips, 3 minutes per issue, per 5.4). Rough cost: a 60s 720p clip is about 15–20MB, so even 10,000 Pro families posting 3 minutes a month adds roughly 0.5–0.6TB a month, about $8–9/month of storage growth and no delivery cost.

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
- Multiple circles, co‑parents.
- Referral programme tuned; scale Meta spend once payback is understood.
- Start the "whole family" expansion as the first cohort's children reach 2–3.

---

## 13. Open decisions

These need Joe and Alison's call. Each has a recommendation, not a final answer, unless marked **Decided**.

**D1. How far to go with encryption in the MVP? Decided (3 Dec 2026): end‑to‑end from day one.**
Photos are encrypted on the parent's phone; keys only on SMS‑verified devices in the circle; recovery code / family backup key; standing consent (at sign‑up) for anyone in the circle to see, save and print, with a per‑person "allow printing" toggle; photo‑based smart features on the device only. **Amended 3 Dec:** text is encrypted in storage but not end‑to‑end, so it can appear in emails and feed an opt‑in AI helper; never used for training. Full detail in section 6.

**D2. Photos in the email: blurred tiles or full images after verification? Decided (follows from D1): blurred tiles.**
- _Recommended:_ blurred tiles + tap to view. Keeps photos out of inboxes (which are forwarded, synced and scanned), gives us per‑reader engagement data and delivery confirmation, and is the only option compatible with E2EE. Risk: some grandparents find the tap‑through confusing, so the web view must be instant (no password, device remembered).
- _Alternative:_ full images inline once a reader is double verified. Easier for grandparents, but breaks the privacy promise once the email leaves our hands.

**D3. Native app vs PWA for parents?**
The share‑sheet extension (a core "low effort" feature) needs a native app on iOS; Android PWAs can receive shares but iOS PWAs cannot. Recommended: native (Expo) for parents, PWA for readers.

**D4. Verification method for readers. Decided (3 Dec 2026).**
Invite by email or phone; three trust tiers (personal text link = verified on opening; personal email invite = SMS code; shareable link = SMS code + parent approval), and admission gives device access automatically; updates go by email only (no SMS alerts or fallback), with push notifications and email nudges for re‑engagement. Full rules in section 6.

**D5. Child email address: real mailbox or time capsule?**
A full email account for a baby raises questions: running real mailboxes (spam, abuse, deliverability), UK rules on children's accounts, and what happens to the address if the company closes. Recommended: start as a **time‑capsule inbox** on our domain (receives issues and forwarded memories, can't send) with a guaranteed export and a handover process; consider a real mailbox later.

**D6. Name.**
"Baby Boop" is the working name. It's fun but narrows us to babies. Shortlist from earlier: Little Chapters (fits the sequential "chapters" idea and stretches to older kids), Boop, First Pages, Tiny Dispatch. Needs domain + UK trademark checks before committing.

**D7. Pricing model. Decided (3 Dec 2026).**
Free forever (Lite) with a 6‑month Pro trial and no card; Pro at £3.99/mo or £29.99/yr; family sponsorship of Pro at the end of the trial. See 5.4 and GO‑TO‑MARKET.md.

**D8. Platform order.**
Build iOS and Android together with Expo, but test and launch on iOS first? Recommended: yes, since the target audience skews iPhone in the UK and iOS share extensions are the harder part.

**D9. Use of AI anywhere. Decided (3 Dec 2026).**
Photos and recordings never touch AI outside the parent's phone. Voice notes are transcribed on the device. The opt‑in text helper runs on the device when the phone is capable (checked automatically), and otherwise falls back to a no‑training, no‑retention server text model, with a short line telling the parent which was used. Details in 5.5.

---

## 14. What to measure

- **Activation:** % of new families who invite ≥2 readers and send their first issue.
- **Retention:** % sending 3 consecutive issues; % still sending at month 6 and 12.
- **Reader engagement:** open rate, photo tap‑through rate, reactions/comments per issue, tracked per reader to trigger the re‑engagement steps in section 6.
- **Virality:** sign‑ups that came from a reader footer / referral.
- **Money:** CAC by channel, trial→paid conversion, ARPU per family (including books and gifts), payback period.

---

## 15. Immediate next steps

1. Joe + Alison answer the remaining open decisions (especially D5 and D6; D1 and D2 are settled).
2. Decide the name; check domains and trademarks.
3. Figma prototype + landing page with waitlist.
4. Set up the repo structure (Expo app, web app, backend) once D3 is settled.
