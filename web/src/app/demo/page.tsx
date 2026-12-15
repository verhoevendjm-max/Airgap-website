import { KeyDemo } from '@/components/KeyDemo';
import { PageHead } from '@/components/PageHead';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/demo');

export default function Page() {
  return (
    <main id="main">
      <PageHead path="/demo" />
      <section className="band" aria-labelledby="demo-title">
        <div className="inner">
          <h2 id="demo-title">See it. But can you read it?</h2>
          <KeyDemo />
        </div>
      </section>
    </main>
  );
}
