import css from '@/styles/Logo.module.css';
import { cx } from '@/lib/cx';
import { Glyph } from './icons';

/** Wordmark "AIR/GAP" with the mark. Exposed to screen readers as one image named "AIR/GAP". */
export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={cx(css.mark, size === 'lg' && css.lg)} role="img" aria-label="AIR/GAP">
      <Glyph className={css.glyph} />
      <span aria-hidden="true">AIR</span>
      <span aria-hidden="true" className={css.slash}>
        /
      </span>
      <span aria-hidden="true">GAP</span>
    </span>
  );
}
