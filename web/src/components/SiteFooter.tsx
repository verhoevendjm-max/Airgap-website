import Link from 'next/link';
import css from '@/styles/SiteFooter.module.css';
import { FOOTER_COLUMNS, PAGES, href } from '@/lib/site';
import { Logo } from './Logo';

export function SiteFooter() {
  return (
    <footer className={css.footer}>
      <div className={`inner ${css.grid}`}>
        <div className={css.brand}>
          <Logo />
          <p>Share in secret.</p>
          <p className={css.note}>
            Preview build. AIR/GAP is in development and not publicly available. This site uses no trackers, no
            analytics and no third-party requests.
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className={css.col}>
            <h2>{col.title}</h2>
            <ul>
              {col.paths.map((p) => (
                <li key={p}>
                  <Link href={href(p)}>{PAGES.find((x) => x.path === p)?.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
