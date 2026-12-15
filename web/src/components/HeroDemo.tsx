'use client';

import { useEffect, useRef, useState } from 'react';
import css from '@/styles/HeroDemo.module.css';
import { Device } from './Device';
import { PseudoQr } from './PseudoQr';

const MESSAGE = 'Gate code changes Friday: 4471.';
const QR_CAPACITY = 120; // bytes shown on the capacity bar
const OVERHEAD = 25; // illustrative envelope overhead in bytes

type Phase = 'type' | 'press' | 'qr' | 'photo';

/**
 * Looping hero illustration: a message is typed on the Vault Phone, shown as a QR,
 * and the everyday phone only receives a photo of it. Decorative (aria-hidden);
 * with reduced motion it stays on the final frame.
 */
export function HeroDemo() {
  const [typed, setTyped] = useState(MESSAGE.length);
  // Server render shows the composed message, so the hero's text is painted with the first frame
  // (good LCP) and the loop picks up from there: press → QR → photo → type again.
  const [phase, setPhase] = useState<Phase>('type');
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('photo'); // static final frame
      return;
    }
    let timers: number[] = [];
    let loops = 0;
    const MAX_LOOPS = 3; // then rest on the final frame: no endless motion next to the text
    const showQr = (from: number) => {
      timers.push(window.setTimeout(() => setPhase('press'), from + 600));
      timers.push(window.setTimeout(() => setPhase('qr'), from + 900));
      timers.push(window.setTimeout(() => setPhase('photo'), from + 2300));
      if (++loops < MAX_LOOPS) timers.push(window.setTimeout(cycle, from + 6800));
    };
    const cycle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setPhase('type');
      setTyped(0);
      for (let i = 1; i <= MESSAGE.length; i++) timers.push(window.setTimeout(() => setTyped(i), 500 + 55 * i));
      showQr(500 + 55 * MESSAGE.length);
    };
    showQr(600);
    return () => timers.forEach(clearTimeout);
  }, []);

  const bytes = typed === 0 ? 0 : typed + OVERHEAD;
  const qrVisible = phase === 'qr' || phase === 'photo';

  useEffect(() => {
    barRef.current?.style.setProperty('width', `${(bytes / QR_CAPACITY) * 100}%`);
  }, [bytes]);

  return (
    <div className={css.art} aria-hidden="true" data-phase={phase}>
      <div className={css.back} data-focus={phase === 'photo' ? 'on' : undefined}>
        <Device kind="online" label="Everyday phone" sublabel="Courier" hero>
          <div className={css.chat}>
            <i />
            <i />
            <div className={css.photo} data-show={phase === 'photo'}>
              <PseudoQr seed="hero" size={21} />
            </div>
            <span data-show={phase === 'photo'}>Photo</span>
          </div>
        </Device>
      </div>
      <div className={css.beam} data-show={qrVisible}>
        <i />
      </div>
      <div className={css.front}>
        <Device kind="vault" label="Vault Phone" sublabel="Vault" mode="Anna" size="lg" hero>
          <div className={css.compose} data-hide={qrVisible}>
            <p className={css.screenTitle}>New message</p>
            <div className={css.field}>
              {MESSAGE.slice(0, typed)}
              <span className={css.caret} data-on={phase === 'type'} />
              {/* The untyped rest is laid out but invisible: the field keeps its size while typing
                  (no reflow, and the largest paint happens once instead of growing per letter). */}
              <span className={css.untyped}>{MESSAGE.slice(typed)}</span>
            </div>
            <div className={css.capacity}>
              <i ref={barRef} />
            </div>
            <p className={css.bytes}>
              {bytes} / {QR_CAPACITY} bytes
            </p>
            <span className={css.mainAction} data-pressed={phase === 'press'}>
              Show QR
            </span>
          </div>
          <div className={css.shown} data-show={qrVisible}>
            <div className={css.shownQr}>
              <PseudoQr seed="hero" size={21} />
            </div>
            <p className={css.shownLabel}>
              <span className={css.dot} />
              QR shown
            </p>
          </div>
        </Device>
      </div>
    </div>
  );
}
