'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Device } from '@/components/Device';
import { Glyph } from '@/components/icons';
import { PseudoQr } from '@/components/PseudoQr';
import css from '@/styles/Pairing.module.css';
import tx from '@/styles/Transfer.module.css';
import { PAIRING_STEPS, type PairScreen } from './data';

function Screen({ s }: { s: PairScreen }) {
  switch (s.kind) {
    case 'start':
      return (
        <div className={tx.stack}>
          <Glyph className={tx.mark} />
          <span className={tx.pill}>{s.text}</span>
        </div>
      );
    case 'qr':
      return (
        <div className={tx.stack}>
          <PseudoQr seed={s.seed} size={21} className={tx.qr} />
          <span className={tx.small}>{s.label}</span>
        </div>
      );
    case 'scan':
      return (
        <div className={tx.stack}>
          <div className={tx.viewfinder}>
            <PseudoQr seed={s.seed} size={21} className={`${tx.qr} ${tx.dim}`} />
            <span className={tx.scanline} aria-hidden="true" />
          </div>
          <span className={tx.small}>{s.label}</span>
        </div>
      );
    case 'code':
      return (
        <div className={tx.stack}>
          <span className={tx.small}>Same on both?</span>
          <span className={tx.code}>
            {s.code.split(' ').map((g) => (
              <span key={g} className={tx.codeGroup}>
                {g}
              </span>
            ))}
          </span>
        </div>
      );
    case 'paired':
      return (
        <div className={tx.stack}>
          <span className={tx.check} aria-hidden="true">
            ✓
          </span>
          <span className={tx.pill}>Paired</span>
        </div>
      );
  }
}

/** Step player: auto-advances every `interval` ms while playing, never under reduced motion. */
export function useStepper(count: number, interval = 2200) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= count - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, interval);
    return () => window.clearInterval(id);
  }, [playing, reduced, count, interval]);

  const go = useCallback(
    (i: number) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(count - 1, i)));
    },
    [count],
  );
  const play = useCallback(() => {
    setStep((s) => (s >= count - 1 ? 0 : s));
    setPlaying(true);
  }, [count]);

  return {
    step,
    go,
    next: () => go(step + 1),
    prev: () => go(step - 1),
    playing,
    play,
    pause: () => setPlaying(false),
    reduced,
  };
}

type Stepper = ReturnType<typeof useStepper>;

function Controls({ s, titles, label, id }: { s: Stepper; titles: string[]; label: string; id: string }) {
  return (
    <div className={css.controls}>
      <button
        type="button"
        className={css.ctl}
        onClick={s.prev}
        disabled={s.step === 0}
        aria-label={`Previous ${label} step`}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </button>
      {!s.reduced && (
        <button
          type="button"
          className={`${css.ctl} ${css.play}`}
          onClick={s.playing ? s.pause : s.play}
          aria-label={s.playing ? `Pause ${label}` : `Play ${label}`}
        >
          {s.playing ? (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M8 5l11 7-11 7z" fill="currentColor" />
            </svg>
          )}
        </button>
      )}
      <button
        type="button"
        className={css.ctl}
        onClick={s.next}
        disabled={s.step === titles.length - 1}
        aria-label={`Next ${label} step`}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </button>
      <ol className={css.rail} aria-label={`${label} steps`} data-scroll-x>
        {titles.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              aria-current={i === s.step ? 'step' : undefined}
              data-done={i < s.step}
              aria-controls={id}
              onClick={() => s.go(i)}
            >
              <span className="sr-only">Step </span>
              <span className={css.railNo}>{i + 1}</span>
              <span className="sr-only">:</span> {t}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Part 1 of "How it works": pairing two Vault Phones in person. Starts once, when 60% visible. */
export function PairingDemo() {
  const s = useStepper(PAIRING_STEPS.length, 1900);
  const cur = PAIRING_STEPS[s.step];
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const { play, reduced } = s;

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          play();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play, reduced]);

  return (
    <div className={css.pairing} ref={ref}>
      <div className={css.flowHead}>
        <span className={css.num}>1</span>
        <div>
          <h3>Pair once, in person</h3>
          <p>Two Vault Phones, side by side. No connection between them, only cameras.</p>
        </div>
      </div>
      <div className={css.pairStage} id="pairing-stage">
        <div className={css.screenSwap} key={`a${s.step}`}>
          <Device kind="vault" label="Vault Phone A" sublabel="Offline" size="sm">
            <Screen s={cur.a} />
          </Device>
        </div>
        <div className={css.screenSwap} key={`b${s.step}`}>
          <Device kind="vault" label="Vault Phone B" sublabel="Offline" size="sm">
            <Screen s={cur.b} />
          </Device>
        </div>
      </div>
      <p className={css.caption} aria-live={s.playing ? 'off' : 'polite'}>
        <strong>{cur.title}.</strong> {cur.caption}
      </p>
      <Controls s={s} titles={PAIRING_STEPS.map((p) => p.title)} label="pairing" id="pairing-stage" />
    </div>
  );
}
