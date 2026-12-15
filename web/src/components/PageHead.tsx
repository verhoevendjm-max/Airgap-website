import Link from 'next/link';
import type { ReactNode } from 'react';
import css from '@/styles/PageHead.module.css';
import { href, page } from '@/lib/site';

/** Page header band: breadcrumb, h1 (`#page-title`), lede from the site map, optional status line. */
export function PageHead({
  path,
  crumbs = [{ path: '/', label: 'Home' }],
  meta,
}: {
  path: string;
  crumbs?: { path: string; label: string }[];
  meta?: ReactNode;
}) {
  const p = page(path);
  return (
    <section className={`band ${css.head}`} aria-labelledby="page-title">
      <div className="inner">
        <nav aria-label="Breadcrumb" className={css.crumbs}>
          {crumbs.map((c) => (
            <Link key={c.path} href={href(c.path)}>
              {c.label}
            </Link>
          ))}
        </nav>
        <h1 id="page-title" className={css.title}>
          {p.title}
        </h1>
        <p className="lede">{p.summary}</p>
        {meta && <p className={css.meta}>{meta}</p>}
      </div>
    </section>
  );
}
