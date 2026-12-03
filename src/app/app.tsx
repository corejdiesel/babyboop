import { Redirect } from 'expo-router';

import { useStore } from '@/lib/store';

/** The app's front door: home if set up, otherwise the welcome screen. */
export default function AppEntry() {
  const onboarded = useStore((s) => s.onboarded);
  return <Redirect href={onboarded ? '/home' : '/welcome'} />;
}
