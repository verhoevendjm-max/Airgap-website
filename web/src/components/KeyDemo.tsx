'use client';

import { useState } from 'react';
import css from '@/styles/KeyDemo.module.css';
import { PseudoQr } from './PseudoQr';

type Key = 'none' | 'wrong' | 'paired';

const KEYS: Array<[Key, string]> = [
  ['none', 'No key'],
  ['wrong', 'Another key'],
  ['paired', 'Paired Vault Phone'],
];

const RESULT: Record<Key, string> = {
  none: 'Anyone can see the image.',
  wrong: 'Another key gives noise, not the message.',
  paired: 'The message appears. In the app, only on the paired Vault Phone.',
};

/** Visual simulation of "only the paired key reads it". Not real cryptography; runs only in the browser. */
export function KeyDemo() {
  const [key, setKey] = useState<Key>('none');
  return (
    <div className={css.demo}>
      <div className={css.photo} data-key={key}>
        <PseudoQr seed="Hello" size={25} className={css.qr} title="Decorative illustration of an encrypted image" />
        <div className={css.noise} aria-hidden="true">
          <PseudoQr seed={`noise-${key}`} size={25} className={css.qr} />
        </div>
        <div className={css.reveal} aria-hidden={key !== 'paired'}>
          <span>Hello</span>
        </div>
      </div>
      <span className={`status status-sim ${css.sim}`}>Visual simulation. Not real cryptography.</span>
      <div className={css.keys} role="radiogroup" aria-label="Try a key">
        {KEYS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={key === k}
            className={css.key}
            onClick={() => setKey(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className={css.result} aria-live="polite">
        {RESULT[key]}
      </p>
    </div>
  );
}
