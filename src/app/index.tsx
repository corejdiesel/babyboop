import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

import { Landing } from '@/components/Landing';
import { useStore } from '@/lib/store';

/** On the web the root is the marketing site and the app lives at /app. In the native apps it goes straight in. */
export default function Index() {
  const onboarded = useStore((s) => s.onboarded);
  if (Platform.OS === 'web') return <Landing />;
  return <Redirect href={onboarded ? '/home' : '/welcome'} />;
}
