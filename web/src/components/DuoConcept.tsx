import css from '@/styles/HomeSections.module.css';
import { Device } from './Device';

function PairedPhone({ owner, partner }: { owner: string; partner: string }) {
  return (
    <div className={css.duoPhone}>
      <Device kind="vault" label={`Vault Phone · ${owner}`} mode={partner} size="sm">
        <span className={css.duoScreen}>
          <span className={css.duoCheck}>✓</span>
          <span className={css.duoPaired}>Paired</span>
        </span>
      </Device>
    </div>
  );
}

/** "AIR/GAP Duo" teaser. A future concept only: not for sale, not a tested product. */
export function DuoConcept() {
  return (
    <div className={css.duo}>
      <div className={css.duoArt} aria-hidden="true">
        <PairedPhone owner="Anna" partner="Ben" />
        <PairedPhone owner="Ben" partner="Anna" />
      </div>
      <div>
        <p className={css.duoTitle}>
          AIR/GAP Duo <span className={css.concept}>Future concept</span>
        </p>
        <p className={css.duoBody}>
          Two identical Vault Phones, prepared as a pair. A concept for the future: not for sale and not a tested
          product.
        </p>
      </div>
    </div>
  );
}
