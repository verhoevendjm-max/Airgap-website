'use client';

import { useState } from 'react';
import css from '@/styles/PricingCards.module.css';

/**
 * Access options. Prices are not set and payments are not live: the checkout is a
 * non-functional preview that never sends or stores anything.
 */
const PASSES = [
  { id: 'access-1', months: 1, unit: 'Month', price: null as string | null, productId: 'MONTH_1', confirmed: true },
  {
    id: 'access-3',
    months: 3,
    unit: 'Months',
    price: null as string | null,
    productId: 'MONTH_3 (to confirm)',
    confirmed: false,
  },
  {
    id: 'access-6',
    months: 6,
    unit: 'Months',
    price: null as string | null,
    productId: 'MONTH_6 (to confirm)',
    confirmed: false,
  },
  {
    id: 'access-12',
    months: 12,
    unit: 'Months',
    price: null as string | null,
    productId: 'MONTH_12 (to confirm)',
    confirmed: false,
  },
];

/** Under evaluation; none is connected. */
const METHODS = [
  'iDEAL | Wero',
  'Visa',
  'Mastercard',
  'American Express',
  'Apple Pay',
  'Google Pay',
  'PayPal',
  'Bitcoin (BTC)',
  'Monero (XMR)',
  'USDC',
  'USDT',
];

const STEPS = ['Select', 'Details', 'Pay', 'Access'];

function Checkout({ months, unit, onClose }: { months: number; unit: string; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  return (
    <div className={css.checkoutInner}>
      <div className={css.checkoutHead}>
        <p className={css.preview}>Preview · payments are not live</p>
        <button type="button" className={css.close} onClick={onClose} aria-label="Close checkout">
          ×
        </button>
      </div>
      <ol className={css.steps}>
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined} data-done={i < step}>
            <span>{i + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <p className={css.summary}>
        AIR/GAP Access ·{' '}
        <strong>
          {months} {unit.toLowerCase()}
        </strong>
      </p>
      {step === 1 && (
        <form
          className={css.form}
          onSubmit={(e) => {
            e.preventDefault();
            setStep(2);
          }}
        >
          <p className={css.guest}>
            <strong>Guest checkout.</strong> No account required.
          </p>
          <label htmlFor="co-email">
            Email for your access code <span>(optional)</span>
          </label>
          <input
            id="co-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <p className={css.fine}>
            Optional: only to send your code and help you recover it. You can also copy the code on screen. Nothing is
            stored in this preview.
          </p>
          <button type="submit" className="btn btn-primary">
            Continue to payment
          </button>
        </form>
      )}
      {step === 2 && (
        <div className={css.form}>
          <p className={css.unavailable}>
            Payment is not available yet. No provider is connected and nothing will be charged.
          </p>
          <p className={css.fine}>Methods under evaluation (not available):</p>
          <ul className={css.methods}>
            {METHODS.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <div className={css.row}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="button" className="btn btn-primary" disabled>
              Pay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PricingCards({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  const pass = PASSES.find((p) => p.id === selected) ?? null;
  return (
    <div className={css.wrap}>
      <ul className={css.grid} aria-label="Prepaid access options">
        {PASSES.map((p) => (
          <li key={p.id} className={css.pass} data-selected={p.id === selected}>
            <span className={css.brand}>AIR/GAP Access</span>
            <p className={css.duration}>
              <span className={css.n}>{p.months}</span>
              <span className={css.unit}>{p.unit}</span>
            </p>
            <p className={css.price}>{p.price ?? 'Price to be announced'}</p>
            <button
              type="button"
              className={`btn ${p.id === selected ? 'btn-primary' : 'btn-secondary'} ${css.cta}`}
              onClick={() => setSelected(p.id)}
              aria-controls="checkout"
            >
              Choose
            </button>
          </li>
        ))}
      </ul>
      {!compact && (
        <ul className={css.facts}>
          <li>Same features in every option</li>
          <li>Prepaid, no auto-renewal</li>
          <li>No account required</li>
        </ul>
      )}
      <section id="checkout" className={css.checkout} hidden={!pass} aria-label="Checkout preview">
        {pass && <Checkout months={pass.months} unit={pass.unit} onClose={() => setSelected(null)} />}
      </section>
    </div>
  );
}
