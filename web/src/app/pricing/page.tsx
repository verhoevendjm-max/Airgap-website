import { DuoConcept } from '@/components/DuoConcept';
import { PageHead } from '@/components/PageHead';
import { PricingCards } from '@/components/PricingCards';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/pricing');

export default function Page() {
  return (
    <main id="main">
      <PageHead path="/pricing" />
      <section className="band" aria-labelledby="plans-title">
        <div className="inner">
          <h2 id="plans-title" className="sr-only">
            Access options
          </h2>
          <PricingCards />
          <DuoConcept />
        </div>
      </section>
    </main>
  );
}
