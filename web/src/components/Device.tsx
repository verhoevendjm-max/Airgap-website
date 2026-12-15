import type { ReactNode } from 'react';
import css from '@/styles/Device.module.css';
import { cx } from '@/lib/cx';

function AirplaneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"
      />
    </svg>
  );
}

function SignalIcon() {
  return (
    <svg viewBox="0 0 24 16" width="16" height="11" aria-hidden="true">
      <rect x="0" y="11" width="4" height="5" rx="1" fill="currentColor" />
      <rect x="6" y="8" width="4" height="8" rx="1" fill="currentColor" />
      <rect x="12" y="4" width="4" height="12" rx="1" fill="currentColor" />
      <rect x="18" y="0" width="4" height="16" rx="1" fill="currentColor" />
    </svg>
  );
}

/**
 * Illustrated phone. `vault` phones show airplane mode and, when `mode` is given, the Vault mode bar.
 * Illustrations only: not app screenshots.
 */
export function Device({
  kind,
  label,
  sublabel,
  mode,
  children,
  active = false,
  hero = false,
  size = 'md',
}: {
  kind: 'vault' | 'online';
  label: string;
  sublabel?: string;
  mode?: string;
  children?: ReactNode;
  active?: boolean;
  hero?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <figure
      className={cx(css.wrap, size !== 'md' && css[size])}
      data-kind={kind}
      data-active={active}
      data-hero={hero || undefined}
    >
      <div className={css.device}>
        <i className={css.rim} aria-hidden="true" />
        <div className={css.screen}>
          <i className={css.glare} aria-hidden="true" />
          <div className={css.statusbar} aria-hidden="true">
            <span>9:41</span>
            {kind === 'vault' ? <AirplaneIcon /> : <SignalIcon />}
          </div>
          {kind === 'vault' && mode !== undefined && (
            <div className={css.modebar} aria-hidden="true">
              <span>Vault</span>
              {mode && <small>{mode}</small>}
            </div>
          )}
          <div className={css.content}>{children}</div>
        </div>
      </div>
      <figcaption className={css.caption}>
        <span className={css.label}>{label}</span>
        {sublabel && <span className={`role ${kind === 'vault' ? 'role-vault' : 'role-courier'}`}>{sublabel}</span>}
      </figcaption>
    </figure>
  );
}
