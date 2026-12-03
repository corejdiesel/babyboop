import { AppScreen } from '@/components/AppScreen';
import { Library } from '@/components/Library';
import { Rise } from '@/components/ui';

/** The circle's view of the Library (e.g. Grandma, verified). No private albums. */
export default function ReaderLibrary() {
  return (
    <AppScreen back tabs={false} kicker="The family library" title="Every little" italic="thing." right={<></>}>
      <Rise index={1}>
        <Library reader />
      </Rise>
    </AppScreen>
  );
}
