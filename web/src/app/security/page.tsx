import { AnatomyOfPrivacy } from '@/components/AnatomyOfPrivacy';
import { PageHead } from '@/components/PageHead';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/security');

export default function Page() {
  return (
    <main id="main">
      <PageHead path="/security" />
      <AnatomyOfPrivacy />
    </main>
  );
}
