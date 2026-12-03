import { Redirect, useLocalSearchParams } from 'expo-router';

/**
 * Landing point for the share sheet. The iOS Share Extension / Android intent
 * filter (see docs/SHARE_EXTENSION.md) opens babyboop://share?photos=a|b&text=…
 * with file URIs copied into the shared App Group container, and we go
 * straight to "Add a moment" with them filled in.
 * TODO(real): SHARE — needs the native extension target and a dev build.
 */
export default function Share() {
  const { photos, text } = useLocalSearchParams<{ photos?: string; text?: string }>();
  return <Redirect href={{ pathname: '/compose', params: { photos: photos ?? '', text: text ?? '' } }} />;
}
