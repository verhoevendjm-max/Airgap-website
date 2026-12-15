import type { ElementType } from 'react';
import { hashSeed, lcg } from '@/lib/pseudoQr';
import css from '@/styles/Headline.module.css';

/** Characters the reels spin through before landing on the real letter. */
const POOL = 'ABCDEF0123456789$&*+/<>=?@#ΔΣΩλξψ';
const REEL = 7;
const KEY = '7f 3a c9 1e 88 b4 02 d7 5c e1 9b 46 aa 0f 63 d2 18 7e c5 39';

/**
 * "Share in secret." headline: each letter spins in like a slot reel through cipher glyphs while a beam
 * sweeps across and a key types out underneath. Pure CSS (see Headline.module.css), so it runs without
 * JavaScript and is switched off by prefers-reduced-motion. Screen readers get the plain text.
 * Reel glyphs are seeded from the text, so server and client markup always match.
 */
export function Headline({
  text = 'Share in secret.',
  as: Tag = 'h1',
  id,
  closing = false,
}: {
  text?: string;
  as?: ElementType;
  id?: string;
  closing?: boolean;
}) {
  const rnd = lcg(hashSeed(text));
  return (
    <div className={`${css.wrap} ${closing ? css.closing : ''}`}>
      <Tag id={id} className={css.title}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className={css.visual}>
          {[...text].map((ch, i) =>
            ch === ' ' ? (
              <span key={i} className={css.space}>
                {'\u00a0'}
              </span>
            ) : (
              <b key={i} className={css.slot}>
                <span className={css.sizer}>{ch}</span>
                <span className={css.reel}>
                  {Array.from({ length: REEL }, (_, j) => (
                    <span key={j} className={css.cg}>
                      <i>{POOL[Math.floor(rnd() * POOL.length)]}</i>
                    </span>
                  ))}
                  <span className={css.fin}>{ch}</span>
                </span>
              </b>
            ),
          )}
          <span className={css.beam} />
        </span>
      </Tag>
      <p className={css.key} aria-hidden="true">
        <span>{KEY}</span>
      </p>
    </div>
  );
}
