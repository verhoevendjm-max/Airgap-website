import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Not found · AIR/GAP' },
  description: 'This page does not exist.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main">
      <section className="band" aria-labelledby="nf-title">
        <div className="inner">
          <h1 id="nf-title">Not here.</h1>
          <p className="lede">This page does not exist.</p>
          <p>
            <Link className="textlink" href="/">
              Back to the homepage
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
