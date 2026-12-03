# Morning runbook: from preview to TestFlight

An ordered, copy-paste checklist. Each step that swaps a mock names the
`TODO(real)` tag it clears (`grep -rn "TODO(real)" src` lists them all; the
index is at the bottom). Placeholders like `YOUR-…` are yours to fill in.
Nothing here has been bought or created yet.

Time guide: §1–§2 about an hour, §3–§9 a day or two of wiring, §11–§12 an
afternoon once the backend is live.

---

## 0. Get the code

```bash
git clone https://github.com/corejdiesel/babyboop && cd babyboop
git checkout claude/project-thread-gxkbay      # PR 3, not merged to main
npm ci
npm test && npm run typecheck && npm run lint
npx expo start --web                            # http://localhost:8081
```

Look around with demo data: `/demo` (Pro) or `/demo?plan=lite`.

## 1. Accounts (Joe)

| Account | For | Cost | Notes |
|---|---|---|---|
| Apple Developer Program (organisation) | App Store | £79/yr | Needs D-U-N-S for the company. Start first: can take days. |
| Expo (free) | EAS build/submit | free tier | `npx eas-cli@latest login` |
| Supabase | Auth + Postgres | free tier | Region: London (eu-west-2) |
| Cloudflare | R2 media, DNS, Email Routing for babyboop.me | free tier | |
| Twilio (or Vonage/MessageBird) | SMS codes | pay as you go | Use **Verify**, not raw SMS |
| Resend (or Postmark) | Email | free tier | Needs DNS on babyboop.app |
| Stripe | Web payments and physical goods | per transaction | Start in **test mode** |
| RevenueCat (optional) | IAP receipts, entitlements | free under $2.5k/mo | Makes §8 much easier |
| Domain registrar | babyboop.app, babyboop.me | ~$10–20/yr each | Cloudflare Registrar is simplest |
| PostHog (EU) | Analytics | free tier | Already connected in this project |

## 2. Environment variables

```bash
cp .env.example .env.local      # fill in the EXPO_PUBLIC_ ones
```

Server secrets go in Supabase (`supabase secrets set KEY=value`) and Vercel
(Project → Settings → Environment Variables). Never prefix a secret with
`EXPO_PUBLIC_`.

## 3. Backend: Supabase (clears `BACKEND`)

```bash
npm i -D supabase
npx supabase init
npx supabase link --project-ref YOUR-PROJECT-REF
# paste the tables from docs/BACKEND.md into supabase/migrations/0001_init.sql, then:
npx supabase db push
npx expo install @supabase/supabase-js react-native-url-polyfill
```

- Auth: enable Email (magic link) and Sign in with Apple (required if you
  offer any other social login on iOS). Phone auth uses Twilio (§4).
- Write RLS policies from the "Row-level security" note in BACKEND.md.
- Replace the zustand `persist` store in `src/lib/store.ts` with Supabase
  queries one slice at a time: children → moments → readers → opens. Keep the
  store as the local cache.
- **Account deletion** in Settings (App Store 5.1.1(v)): an Edge Function
  that deletes the user, their circles if sole parent, and R2 objects.

## 4. SMS verification (clears `SMS`, `INVITES`)

```bash
npx supabase functions new verify-start
npx supabase functions new verify-check
npx supabase secrets set TWILIO_ACCOUNT_SID=… TWILIO_AUTH_TOKEN=… TWILIO_VERIFY_SERVICE_SID=…
```

- `verify-start`: `POST https://verify.twilio.com/v2/Services/$SID/Verifications` with `To`, `Channel=sms`.
- `verify-check`: `POST …/VerificationCheck` with `To`, `Code`; on `approved`, set `members.status='verified'` and store the device public key.
- SMS invite links: generate a 32-byte token, store its SHA-256 in `invites`, text `https://babyboop.app/join?t=TOKEN`. Single use, 7-day expiry.
- Add the App Review test number to an allow-list that accepts `000000`.
- Rate-limit by number and IP (Twilio Verify has fraud guard; switch it on).

## 5. Email (clears `EMAIL`, `SEND`)

1. Add babyboop.app in Resend → copy the DNS records into Cloudflare (§10).
2. `npx supabase functions new send-issue` and import
   `src/lib/email/templates.ts` (no imports, so it runs in Deno as-is).
3. Schedule it hourly:
   ```sql
   select cron.schedule('send-issues', '5 * * * *', $$ select net.http_post('https://YOUR-PROJECT.functions.supabase.co/send-issue') $$);
   ```
4. Blurred previews: the app makes a ~20px JPEG on device at upload; the
   email uses it as the tile background. Never put real photos in email.
5. Add "Send a test issue now" in Settings for App Review.
6. Opens: count a click on "See Ava's photos" (signed link) and a reader-view
   load; no tracking pixels. Writes to `opens` (clears the `opens` TODO in
   `store.ts` and `engagement.tsx`).
7. Resend, trial-ending pair, year-book reminder: daily cron functions, as
   listed in BACKEND.md "Scheduled jobs".

## 6. Media storage: Cloudflare R2 (clears `UPLOAD`)

```bash
npx wrangler r2 bucket create babyboop-media
npx wrangler r2 bucket cors put babyboop-media --rules '[{"AllowedOrigins":["https://babyboop.app"],"AllowedMethods":["PUT","GET"],"AllowedHeaders":["*"]}]'
```

- Create an R2 API token (Object Read & Write, this bucket only) → secrets.
- Edge Function `media-upload-url` returns a presigned PUT (S3 API, `aws4fetch`), max 25 MB, key `circleId/momentId/uuid`.
- In `compose.tsx`/`QuestionDeck.tsx` on save: resize (`expo-image-manipulator`, 2560px), make the 20px blur preview, `encryptMedia()`, PUT, then insert `media` rows.

## 7. Encryption on (clears `CRYPTO`)

- Web: `src/lib/crypto.ts` works today (tested: `npm test`).
- iOS/Android: decide CryptoKit Expo module (recommended, keeps export
  compliance simple) or `react-native-quick-crypto` (bundled OpenSSL, needs
  the encryption paperwork). See `docs/APP_STORE.md` §7.
- Onboarding: generate the circle key, show `makeRecoveryCode()` once, store
  `wrapWithRecoveryCode()` output in `circles.recovery_wrap`.
- On reader verification, a parent device calls `sealForDevice()` and uploads
  the envelope. Then remove the "Preview build" banner and switch the copy on.

## 8. Payments (clears `STRIPE`, `GIFTS`)

**Web (Stripe, test mode first):**
```bash
npm i stripe   # server side, in the functions
stripe login && stripe listen --forward-to localhost:54321/functions/v1/stripe-webhook
```
- Products (test mode): Pro monthly £3.99, Pro yearly £29.99, Inbox £1.99/mo,
  Post edition £4.99/mo, gifts £39 / £69 / £119, pot contributions (custom
  amount), year book £45. All amounts come from `src/lib/pricing.ts`.
- `checkout` function creates a Checkout Session; `stripe-webhook` fulfils:
  grant Pro (`circles.pro_until`), mint gift codes (format in
  `src/lib/giftcode.ts`, store in `gifts`), start Post edition.
- Swap `src/components/Checkout.tsx` for a redirect to the Session URL on web.

**iOS (In-App Purchase, required for digital unlocks):**
```bash
npx expo install react-native-purchases      # RevenueCat, or expo-iap for raw StoreKit
```
- App Store Connect → In-App Purchases: `pro_monthly`, `pro_yearly`,
  `inbox_monthly` (auto-renewable, one subscription group), `pro_gift_12m`
  (non-renewing). Needs Agreements, Tax and Banking done first.
- In the iOS app, Premium/Sponsor buy through IAP; gift codes can still be
  redeemed; physical goods (book, Post edition) use Stripe.
- App Store Server Notifications v2 → `app-store-webhook` (or RevenueCat
  webhook) updates `circles.pro_until`.

## 9. Writing helper server fallback

- Edge Function `helper-tidy`: takes `{ text }`, calls the model with a short
  "tidy this into a warm paragraph, keep the parent's words" prompt, returns
  `{ text }`. Words only; don't log bodies. Use the API's zero-retention
  option if your plan has it.
- Device engines (`helper.ts` TODOs): iOS `SystemLanguageModel` via a small
  Swift Expo module; Android Gemini Nano via ML Kit GenAI. Both optional for
  v1: the fallback note already shows.
- Native audio (`AUDIO`): `npx expo install expo-audio`, swap
  `src/lib/audio.ts` for the recorder/player. Permission strings are already
  in `app.json`.

## 10. Domains and DNS

**babyboop.app → Vercel (site + web app):**
1. Vercel → project babyboop → Settings → Domains → add `babyboop.app` and `www.babyboop.app`.
2. In Cloudflare DNS (DNS only, grey cloud):
   ```
   A      babyboop.app      76.76.21.21
   CNAME  www               cname.vercel-dns.com
   ```
   (Use whatever records Vercel shows if they differ.)
3. Email sending (Resend shows exact values):
   ```
   TXT  send            v=spf1 include:amazonses.com ~all
   TXT  resend._domainkey   (DKIM value from Resend)
   TXT  _dmarc          v=DMARC1; p=quarantine; rua=mailto:dmarc@babyboop.app
   ```
4. Universal links: host `/.well-known/apple-app-site-association` (add to
   `public/`) with `app.babyboop`; `app.json` already lists
   `applinks:babyboop.app`.

**babyboop.me → child inboxes (clears the inbox TODO):**
Cloudflare → Email → Email Routing → enable for babyboop.me (adds MX) →
catch-all to a Worker that accepts only DKIM-signed mail from babyboop.app.

## 11. Build and submit with EAS

```bash
npx eas-cli@latest login
npx eas-cli@latest init                 # fills owner + projectId in app.json
npx eas-cli@latest credentials          # let EAS create certs/profiles
npx eas-cli@latest build --profile development --platform ios   # dev build for testing native bits
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest submit --platform ios --latest               # uploads to App Store Connect
```

Fill `eas.json` → `submit.production.ios` (`appleId`, `ascAppId`,
`appleTeamId`) first. TestFlight internal testing works as soon as the build
processes.

## 12. App Store Connect

Follow `docs/APP_STORE.md`: create the app (`app.babyboop`), paste the
listing, upload `docs/screenshots/app-store/6.9/*` (and `6.3/*`), answer App
Privacy and age rating, export compliance, review notes with the demo
account, attach IAPs to the version, submit.

## 13. Printing partner (clears `post.tsx`, `book.tsx` TODOs)

Pick a UK print API (e.g. Prodigi, Gelato, or a local partner). The parent's
device renders and decrypts the pages, uploads a print PDF to a short-lived
R2 object, the order is placed, and the PDF is deleted after dispatch.

## 14. Before you press Submit

- [ ] Hide `/emails`, `/ops`, `/demo` (except for the review account) in production.
- [ ] Encryption copy matches reality (§7).
- [ ] Privacy policy and terms reviewed, company details filled in (`src/content/legal.ts`).
- [ ] Account deletion works in the app.
- [ ] IAP products approved and attached to the version.
- [ ] `npm test && npm run typecheck && npm run lint` all pass.

---

## TODO(real) index

| Tag | Where | Runbook |
|---|---|---|
| BACKEND | `src/lib/store.ts` | §3 |
| SMS | `src/app/join.tsx` | §4 |
| INVITES | `src/app/add-reader.tsx` | §4 |
| EMAIL | `src/lib/email/templates.ts` | §5 |
| SEND | `src/app/preview.tsx` | §5 |
| opens | `src/lib/store.ts`, `src/app/engagement.tsx` | §5.6 |
| UPLOAD | `src/app/compose.tsx` | §6 |
| CRYPTO | `src/lib/crypto.ts`, `src/app/settings.tsx` | §7 |
| STRIPE | `src/components/Checkout.tsx` | §8 |
| GIFTS | `src/lib/giftcode.ts` | §8 |
| helper engines | `src/lib/helper.ts` | §9 |
| AUDIO | `src/lib/audio.ts` | §9 |
| inbox mail | `src/app/inbox.tsx`, `src/app/reader/[id].tsx` | §10 |
| SHARE | `src/app/share.tsx` | `docs/SHARE_EXTENSION.md` |
| print | `src/app/post.tsx`, `src/app/book.tsx` | §13 |
| export zip | `src/app/export.tsx` | §6 + §7 |
| ops data | `src/app/ops.tsx`, `src/lib/costs.ts` | §3 |
| legal review | `src/content/legal.ts` | §14 |
| EAS ids | `app.json`, `eas.json` | §11 |
