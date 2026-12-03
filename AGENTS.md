This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Baby Boop conventions

- Brand direction "Soft glow" (Joe, 3 Dec 2026, inspired by the feel of Teamtailor, never its assets): white backgrounds only, never dark; the thick pastel thread ribbons stay the hero (`Ribbons`), with blurred orbs of pink, butter and baby blue as a supporting glow behind them (`Orbs`); one font, Hanken Grotesk; soft radii (14/20/28/40); glass-white cards; selected answers glow butter; rose `#E0479E` is a signal only. Moodboard: https://claude.ai/artifact/XV7UUyGgmtxd73iStopkQP. App icons are rendered by `node scripts/brand-icons.js`.

- Style only through `src/theme/tokens.ts` and the kit in `src/components/ui.tsx`. No raw hex values in screens.
- Motion: use `Rise` for staggered entrances, `PressableScale` for anything tappable, springs from `motion.*`. Respect reduced motion (Reanimated does this for layout animations; check `useReducedMotion` for loops).
- With the React Compiler on, update shared values with `.set()` rather than assigning `.value`.
- Privacy model (decided 3 Dec 2026): photos are end-to-end encrypted on the parent's device. Keys go only to verified circle devices (SMS-verified), with a recovery code for the parent. The server stores only ciphertext plus tiny on-device-generated blur previews. Printing: standing consent at onboarding (3 Dec 2026) lets verified circle members view, save and order prints or posted issues; parents can switch it off in Settings (`allowPrinting`). No per-issue unlock. Text and voice-note transcripts are not end-to-end encrypted (encrypted at rest, never used for training) so the opt-in writing helper can work; recorded audio is treated like photos. The helper runs on-device where supported (Apple Foundation Models, Android AICore, WebGPU) and falls back to the server with a visible note. Design sending/verification and the data layer around this; no server-side processing of photos.
- Until encryption ships, user-facing copy must not claim it in live (non-preview) flows.
- Run `npm run typecheck && npm run lint` before committing.
- Invites and delivery (decided 3 Dec 2026): invite by email or phone. Confirming the phone by SMS admits a reader to the circle and authorises that device. Monthly updates go by email; readers without an email get an SMS alert and are repeatedly nudged to add one (SMS costs money). Track engagement per reader per channel; if email engagement falls below their SMS engagement, fall back to SMS (or try other re-engagement levers). Reader traffic matters more than SMS cost.
- Verification trust tiers (decided 3 Dec 2026): (1) personal SMS invite = single-use, expiring link bound to the recipient's number; opening it counts as phone-verified (optional light check on first open, e.g. last digits of the number); the SMS says the link works once. (2) Email invite = must confirm a mobile by SMS code. (3) Public share link (e.g. Instagram) = request to join, SMS code, then parent approval.

- Library and plans (Joe, 3 Dec 2026): the Library has a folder per child (plus "Together" when a circle has several children), with that child's albums inside, every month's media, and a lifetime slider (the ribbon as a timeline, bump to now). Lite: last 3 months fully visible; older months show one photo each, picked by a stable seeded hash of child + month (`src/lib/access.ts`), the rest locked. Pro (£3.99 a month or £29.99 a year, 6-month free trial, adds video; prices in `src/lib/pricing.ts`) unlocks everything, all time, and anyone in the circle can pay for it ("Gift Pro"). Nothing is deleted on Lite.
- Mocks and the backend (3 Dec 2026): everything runs on the device today. Every mock that needs a real service is tagged `TODO(real)` in the code; `docs/MORNING_RUNBOOK.md` lists them in order, `docs/BACKEND.md` has the schema and API, `docs/APP_STORE.md` the submission checklist. Internal pages (`/emails`, `/ops`, `/demo`) must be hidden in production builds.
- Routes: web root `/` is the landing page and the app lives at `/app`. Gifting and payments: `/gift`, `/redeem`, `/sponsor`, `/post`, `/book`, `/inbox`. Readers: `/reader/[id]`, `/engagement`. Data and legal: `/export`, `/privacy`, `/terms`. Share sheet target: `/share`.
