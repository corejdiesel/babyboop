# Baby Boop backend: schema, API and media pipeline

Status: design, not built. The app currently keeps everything on the device
(`src/lib/store.ts`). Every place that needs this backend is tagged
`TODO(real)` in the code; `docs/MORNING_RUNBOOK.md` lists them in order.

## Shape

Two workable shapes. Both stay on free tiers until there are real families.

| | A. Supabase + R2 (recommended to start) | B. Cloudflare Workers + D1 + R2 |
|---|---|---|
| Auth | Supabase Auth (email magic link, Apple, phone OTP) | Roll our own (Workers + Twilio Verify) |
| Database | Postgres with row-level security | D1 (SQLite) |
| Media | Cloudflare R2 (free egress), presigned PUT/GET | R2 |
| Jobs | Supabase cron + Edge Functions | Cron Triggers + Queues |
| Why | Fastest to a real login, RLS does the permission work | Cheapest at scale, one vendor |

Media goes to R2 in both, because family photos are read many times and R2
has no egress fees. The server only ever stores **ciphertext** for photos,
video and audio, plus a tiny blurred preview made on the parent's phone.

## Encryption model (implemented in `src/lib/crypto.ts`, tested)

- One AES-256-GCM **circle key** per circle, made on the first parent's phone.
- Each media file: `encryptMedia(circleKey, bytes, aad)` where `aad` is
  `circleId:momentId:index`, so files can't be swapped between moments.
- Each verified device has an ECDH P-256 key pair (private half non-extractable,
  in the Keychain / IndexedDB). The circle key reaches it as an **envelope**
  (`sealForDevice`), which the server stores in `device_keys`.
- A parent device seals the circle key for a new reader's device once that
  reader passes SMS verification. Until a parent device is online, the reader
  sees "Nearly there" (the same pending state as share-link approval).
- **Recovery code** (24 symbols) wraps the circle key with PBKDF2-SHA256
  (600k iterations). Only the wrapped blob is stored.
- Words and transcripts: TLS in transit, encrypted at rest (Postgres disk
  encryption plus column-level `pgsodium` for `moments.text` if wanted).
  Readable by the server so the helper, search, print and email work.

## Tables (Postgres)

```sql
-- people
create table profiles (
  id uuid primary key references auth.users,
  name text not null,
  phone_e164 text unique,
  email text,
  created_at timestamptz default now()
);

create table circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles not null,
  send_day text check (send_day in ('first','fifteenth','last')) default 'first',
  allow_printing boolean default true,
  plan text check (plan in ('lite','pro')) default 'lite',
  pro_until timestamptz,
  pro_source jsonb,               -- { kind: trial|self|gift|sponsor|pot, by }
  recovery_wrap jsonb,            -- RecoveryWrap from crypto.ts
  created_at timestamptz default now()
);

create table children (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles on delete cascade,
  name text not null,
  dob date not null,              -- due date if not born yet
  inbox_handle text unique,       -- name@babyboop.me
  inbox_forward boolean default true,
  inbox_handover_at date
);

create table members (           -- parents and readers
  circle_id uuid references circles on delete cascade,
  profile_id uuid references profiles,
  role text check (role in ('parent','reader')) not null,
  relationship text,
  status text check (status in ('not_invited','invited','pending_approval','verified')) not null,
  invited_via text check (invited_via in ('sms_link','email','share_link')),
  delivery text check (delivery in ('email','sms','post')) default 'email',
  can_print boolean default true,
  managed_email boolean default false,
  primary key (circle_id, profile_id)
);

create table invites (
  token_hash bytea primary key,   -- sha256 of the single-use token
  circle_id uuid references circles on delete cascade,
  phone_e164 text, email text,
  via text not null, expires_at timestamptz not null, used_at timestamptz
);

create table devices (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles on delete cascade,
  public_key text not null,       -- exportPublicKey()
  label text, last_seen timestamptz
);

create table device_keys (        -- circle key envelopes, one per device per circle
  circle_id uuid references circles on delete cascade,
  device_id uuid references devices on delete cascade,
  envelope jsonb not null,        -- Envelope from crypto.ts
  primary key (circle_id, device_id)
);

create table collections (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles on delete cascade,
  name text, emoji text, tint text, private boolean default false
);

create table moments (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles on delete cascade,
  issue text not null,            -- '2026-12'
  child_ids uuid[] not null,
  prompt text, choice text, text text,
  collection_id uuid references collections,
  created_by uuid references profiles,
  created_at timestamptz default now()
);

create table media (
  id uuid primary key default gen_random_uuid(),
  moment_id uuid references moments on delete cascade,
  kind text check (kind in ('photo','video','voice','sound')),
  r2_key text not null,           -- ciphertext only
  bytes int, seconds int,
  blur_preview text,              -- ~20px JPEG as data URI, made on device
  transcript text,                -- voice notes only (not E2E, see privacy model)
  position int
);

create table reactions (moment_id uuid references moments on delete cascade, profile_id uuid, emoji text, primary key (moment_id, profile_id, emoji));
create table comments  (id uuid primary key default gen_random_uuid(), moment_id uuid references moments on delete cascade, profile_id uuid, text text, created_at timestamptz default now());
create table letters   (id uuid primary key default gen_random_uuid(), child_id uuid references children on delete cascade, from_name text, body text, open_at date);

create table issues (             -- one row per circle per month once sent
  circle_id uuid references circles on delete cascade,
  issue text, sent_at timestamptz, primary key (circle_id, issue)
);
create table opens (              -- engagement, per reader per issue per channel
  circle_id uuid, issue text, profile_id uuid,
  channel text check (channel in ('email','sms','web','app')),
  first_at timestamptz, primary key (circle_id, issue, profile_id, channel)
);
create table nudges (circle_id uuid, issue text, profile_id uuid, kind text, at timestamptz default now());

create table payments (           -- Stripe and App Store, one ledger
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles,
  payer_profile uuid references profiles,
  provider text check (provider in ('stripe','app_store','play')),
  provider_ref text unique,
  product text,                   -- pro_monthly, pro_yearly, gift_first_year, book, post_edition, inbox
  amount_pence int, currency text default 'GBP',
  created_at timestamptz default now()
);
create table gifts (
  code text primary key,          -- BOOP-XXXX-XXXX (src/lib/giftcode.ts format)
  kind text not null, payment_id uuid references payments,
  from_name text, to_name text, message text,
  redeemed_circle uuid references circles, redeemed_at timestamptz,
  expires_at timestamptz
);
create table pot_contributions (id uuid primary key default gen_random_uuid(), circle_id uuid references circles, payment_id uuid references payments, by_name text, pence int, at timestamptz default now());
create table post_subscriptions (id uuid primary key default gen_random_uuid(), circle_id uuid references circles, name text, address text, postcode text, payment_id uuid references payments, active boolean default true);
```

Row-level security: a profile can read a circle's rows if it is a `members`
row with `status = 'verified'` (readers) or `role = 'parent'`. Readers never
see `collections.private = true` or their moments.

## API (Edge Functions / Workers)

| Method | Path | Does |
|---|---|---|
| POST | `/api/verify/start` | Send SMS code (Twilio Verify). Rate-limited per number and IP. |
| POST | `/api/verify/check` | Check code; mark member verified; register device public key. |
| POST | `/api/invites` | Parent creates invite; sends SMS link or email (`invite()` template). |
| GET | `/api/invites/:token` | Opens a single-use SMS link; counts as phone-verified. |
| POST | `/api/members/:id/approve` | Parent lets in a share-link request. |
| POST | `/api/device-keys` | Parent device uploads envelopes for newly verified devices. |
| POST | `/api/media/upload-url` | Presigned R2 PUT for ciphertext (max 25 MB photo, 300 MB video). |
| GET | `/api/media/:id` | Presigned R2 GET (only for verified members). |
| POST/GET | `/api/moments` | Create and list moments for an issue. |
| POST | `/api/moments/:id/react` · `/comment` | Reactions and comments. |
| POST | `/api/helper/tidy` | Server fallback for the writing helper. Words only, no logging of content. |
| POST | `/api/checkout` | Stripe Checkout Session for web: gifts, sponsor, pot, book, post edition. |
| POST | `/api/webhooks/stripe` | Fulfils payments: grant Pro, mint gift codes, start Post edition. |
| POST | `/api/webhooks/app-store` | App Store Server Notifications v2 for IAP subscriptions. |
| POST | `/api/gifts/redeem` | Validate code server-side, apply Pro to the circle. |
| POST | `/api/inbound-mail` | Child inbox: accepts mail only from Baby Boop senders, stores it, forwards a copy. |
| GET | `/api/export` | Manifest of every media key, decrypted and zipped on the device. |

Scheduled jobs:
- **Send day** (hourly, picks circles whose local send time passed): render
  `monthlyIssue()` per reader, send by email or SMS, write `issues`.
- **Resend** (daily): readers with no `opens` row 3 days after send get the
  issue again with `resendSubject()`; parents get a "Grandma hasn't seen it"
  nudge with a `whatsappNudge()` link.
- **Trial ending** (daily): 7 days before `pro_until`, send
  `trialEndingParent()` and `trialEndingCircle()`.
- **Year book** (daily): child reaches month 11, send `yearBookReminder()`.
- **On this day** (daily, push): one photo from a year ago (Pro), or a nudge
  on Lite when that month is locked.

## Video (spike notes)

Short clips (Pro only, max 60 s at launch):

1. On the phone: transcode to 1080p HEVC/H.264 (expo-video-thumbnails for the
   poster, native `AVAssetExportSession` via a small module for the transcode).
2. Encrypt the whole file with the circle key (`encryptMedia`), upload as one
   object. Playback: download, decrypt to a temp file, play with `expo-video`.
   Fine up to ~60 s / 60 MB.
3. Longer clips later: **encrypted HLS**. Segment on device into 4–6 s `.ts`
   or fMP4 chunks, encrypt each with AES-128 (HLS `EXT-X-KEY METHOD=AES-128`)
   using a per-video key, upload segments and the playlist to R2. The
   per-video key is itself encrypted with the circle key and fetched by the
   player through a custom key loader (AVPlayer `AVAssetResourceLoaderDelegate`
   on iOS, hls.js `loader` on web). The server never sees the key.
   Cost: no transcoding servers, R2 storage only.

## Child inbox mail

`*@babyboop.me` MX to Cloudflare Email Routing (free) → Worker → accept only
mail signed by our sending domain (DKIM) → store in R2 → optional forward to
the parent. Handover: the child sets a password and the address becomes a
normal receiving mailbox (later: partner with a mailbox provider).

## Costs (see `/ops` and `src/lib/costs.ts`)

A heavy Pro family in year 3 stores about 11 GB, roughly £0.13 a month on R2,
and about £0.21 a month all in with email and a couple of SMS readers. Pro at
£3.99 a month leaves plenty of room. SMS is the cost to watch, which is why
readers are nudged to add an email.
