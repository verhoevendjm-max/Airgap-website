import { ActivateFlow } from '@/components/ActivateFlow';
import { PageHead } from '@/components/PageHead';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/activate');

export default function Page() {
  return (
    <main id="main">
      <PageHead path="/activate" />
      <section className="band" aria-label="Activation">
        <div className="inner">
          <ActivateFlow />
        </div>
      </section>
    </main>
  );
}
