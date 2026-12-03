# Share sheet: "Share to Baby Boop"

Goal: in Photos (or WhatsApp), tap Share → Baby Boop → the app opens on
"Add a moment" with the photos already in, ready for a line of text or an
album.

## What's in the repo now

- `src/app/share.tsx`: the landing route. It takes `photos` (a `|`-separated
  list of file URIs) and `text`, and redirects to `/compose` with them
  filled in. You can try it on the web: `/share?text=Hello`.
- `compose.tsx` accepts `photos` and `text` params.

## What needs a native build (not doable in Expo Go)

Expo's managed workflow can add a Share Extension through a **config plugin**,
so there's still no hand-edited `ios/` folder. Two options:

1. **`expo-share-intent`** (community config plugin, most used). Handles the
   iOS Share Extension target, App Group, and Android `SEND`/`SEND_MULTIPLE`
   intent filters, and exposes a `useShareIntent()` hook.
   ```bash
   npx expo install expo-share-intent
   ```
   Then in `app.json` plugins:
   ```json
   ["expo-share-intent", {
     "iosActivationRules": { "NSExtensionActivationSupportsImageWithMaxCount": 15, "NSExtensionActivationSupportsMovieWithMaxCount": 1, "NSExtensionActivationSupportsText": true },
     "androidIntentFilters": ["image/*", "video/*", "text/*"]
   }]
   ```
   In the root layout, read `useShareIntent()` and `router.push('/share', { photos, text })`.
2. **`@bacons/apple-targets`** for a fully custom SwiftUI extension (a mini
   composer inside the share sheet itself, so the user never leaves Photos).
   Nicer, more work. Good for v1.1.

Either way:
- Check the plugin supports the Expo SDK in `package.json` before installing
  (`npx expo install` picks the right version).
- Build with `npx eas-cli@latest build --profile development --platform ios`
  and test on a real phone. Extensions don't run in Expo Go.
- The App Group ID (e.g. `group.app.babyboop`) must be enabled on the bundle
  ID in the Apple Developer portal. EAS credentials can do this for you.
- Photos shared in are resized and encrypted in the main app (same path as
  the picker), never in the extension, which has tight memory limits.

Sticking point for the morning: pick option 1 or 2. Recommendation: option 1
for the first TestFlight, option 2 later.
