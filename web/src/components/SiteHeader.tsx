'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import css from '@/styles/SiteNav.module.css';
import { DOCK, SHEET_GROUPS, PAGES, href } from '@/lib/site';
import { Logo } from './Logo';
import { ArrowIcon } from './icons';

type IconName = (typeof DOCK)[number]['icon'] | 'more';

function DockIcon({ name }: { name: IconName }) {
  const p = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (name) {
    case 'home':
      return (
        <svg {...p}>
          <path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...p}>
          <path d="M12 4l8 4-8 4-8-4z" />
          <path d="M4 12l8 4 8-4" />
          <path d="M4 16l8 4 8-4" />
        </svg>
      );
    case 'qr':
      return (
        <svg {...p}>
          <rect x="4" y="4" width="6" height="6" rx="1" />
          <rect x="14" y="4" width="6" height="6" rx="1" />
          <rect x="4" y="14" width="6" height="6" rx="1" />
          <path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2" />
        </svg>
      );
    case 'card':
      return (
        <svg {...p}>
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <path d="M3 10h18M7 15h4" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <circle cx="6" cy="12" r="1.2" />
          <circle cx="12" cy="12" r="1.2" />
          <circle cx="18" cy="12" r="1.2" />
        </svg>
      );
  }
}

function normalise(path: string) {
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

function isCurrent(itemHref: string, pathname: string) {
  if (itemHref === '/') return pathname === '/';
  if (itemHref.startsWith('/#')) return false;
  return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
}

/** Top bar (brand + "Get access"), the floating bottom dock, and the "More" sheet with all pages. */
export function SiteHeader() {
  const pathname = normalise(usePathname() ?? '/');
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);

  // Close the sheet on navigation.
  useEffect(() => setOpen(false), [pathname]);

  /** Close and hand focus back to "More" (Escape, scrim). */
  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };

  // When open: focus the first link, close on Escape and return focus to "More".
  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className={css.top}>
        <Link href="/" className={css.brand} aria-label="AIR/GAP home">
          <Logo />
        </Link>
        <Link href={href('/pricing')} className={`btn btn-primary ${css.cta}`}>
          Get access <ArrowIcon />
        </Link>
      </header>
      <nav className={css.dock} aria-label="Main">
        <ul>
          {DOCK.map((item) => (
            <li key={item.href}>
              <Link
                href={href(item.href)}
                className={css.item}
                aria-current={isCurrent(item.href, pathname) ? 'page' : undefined}
              >
                <DockIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <button
              ref={moreRef}
              type="button"
              className={css.item}
              aria-expanded={open}
              aria-controls="all-pages"
              onClick={() => setOpen((v) => !v)}
            >
              <DockIcon name="more" />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
      <div
        id="all-pages"
        ref={sheetRef}
        className={css.sheet}
        hidden={!open}
        role="dialog"
        aria-label="All pages"
        // Non-modal sheet: close when a link is chosen (also the current page) or focus leaves it.
        onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null;
          if (to && !sheetRef.current?.contains(to) && to !== moreRef.current) setOpen(false);
        }}
      >
        {SHEET_GROUPS.map((group) => (
          <div key={group.title} className={css.group}>
            <h2>{group.title}</h2>
            <ul>
              {group.paths.map((p) => (
                <li key={p}>
                  <Link href={href(p)} aria-current={pathname === p ? 'page' : undefined}>
                    {PAGES.find((x) => x.path === p)?.title ?? p}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {open && <button type="button" className={css.scrim} aria-label="Close pages" onClick={close} />}
    </>
  );
}
