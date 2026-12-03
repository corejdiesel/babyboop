# Baby Boop

A private, beautifully designed monthly newsletter about your little one, written by parents and sent to the people who love them.

- Product plan: `docs/PLAN.md` (on its own branch until merged)
- Screenshots of the current build: [docs/screenshots](docs/screenshots)

## The app

One Expo (React Native) codebase that builds the **iOS app, the Android app and the website**, so they stay in step. Expo SDK 58, Expo Router, Reanimated 4.

```bash
npm install
npm run web        # open in the browser
npm run ios        # iOS simulator (needs a Mac) or scan the QR code with a dev build
npm run typecheck
npm run lint
npm run build:web  # static web build in dist/
```

### What's in this first slice

| Screen | What it does |
|---|---|
| Welcome | Full-screen swirling pastel gradient (pink / blue / butter yellow) with a white card on top |
| Onboarding (3 steps) | Your name, child's name + birthday or due date (bump mode), add your circle, pick a send day, privacy promise |
| This month | Countdown to send day, moment/photo/reader counts, age-appropriate prompts, everything added so far |
| Add a moment | Photos and/or a line, optionally answering a prompt; "boop" celebration on save |
| Circle | The readers: add by UK mobile, relationship, invite status, remove |
| Preview | The issue as readers see it: blurred photo tiles "in their inbox" vs full photos "after they verify" |

Data is stored on the device for now (zustand + AsyncStorage). The shapes mirror the plan's data model so the backend (Supabase, SMS verification, email sending) can slot in next.

### Layout

```
src/app/            routes (Expo Router)
src/components/     UI kit (ui.tsx), SwirlBackground, TabBar, shells
src/lib/            store, dates, prompt library
src/theme/tokens.ts colours, type scale, radii, shadow, motion curves
```
