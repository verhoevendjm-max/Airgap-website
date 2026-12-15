import css from '@/styles/PageHead.module.css';
import { page } from '@/lib/site';
import { PageHead } from './PageHead';

/**
 * A page whose content is not published yet: shows what it will contain and the gate
 * that must pass before it is published. Keeps the site honest while it is in development.
 */
export function PlaceholderPage({
  path,
  outline,
  gate,
  crumbs,
}: {
  path: string;
  outline: string[];
  gate: string;
  crumbs?: { path: string; label: string }[];
}) {
  const p = page(path);
  return (
    <main id="main">
      <PageHead
        path={path}
        crumbs={crumbs}
        meta={<span className="status status-planned">Content in phase {p.phase}</span>}
      />
      <section className="band band-tight" aria-labelledby="outline-title">
        <div className={`inner card ${css.outline}`}>
          <h2 id="outline-title" className={css.outlineTitle}>
            What this page will contain
          </h2>
          <ol>
            {outline.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p className={css.gate}>
            <strong>Published after:</strong> {gate}.
          </p>
        </div>
      </section>
    </main>
  );
}
