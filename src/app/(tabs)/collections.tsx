import { AppScreen } from '@/components/AppScreen';
import { Library } from '@/components/Library';
import { Rise } from '@/components/ui';

/** Parent's Library tab: a folder per child, their albums, and every month. */
export default function LibraryTab() {
  return (
    <AppScreen kicker="Library" title="Everything," italic="kept.">
      <Rise index={1}>
        <Library />
      </Rise>
    </AppScreen>
  );
}
