'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Device } from '@/components/Device';
import { Glyph } from '@/components/icons';
import { PseudoQr } from '@/components/PseudoQr';
import css from '@/styles/HowItWorks.module.css';
import { MESSAGE, SEND_STEPS, SERVICES, type Slot } from './data';
import { ParticleMorph } from './ParticleMorph';

const ALL: Slot[] = ['offA', 'onA', 'onB', 'offB'];

function Chat() {
  return (
    <div className={css.chat} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

function PhotoBubble({ incoming = false }: { incoming?: boolean }) {
  return (
    <div className={`${css.bubble} ${incoming ? css.incoming : ''}`}>
      <div className={css.photo}>
        <PseudoQr seed={MESSAGE} size={21} className={css.photoQr} />
      </div>
      <span>Photo</span>
    </div>
  );
}

/**
 * Part 2 of "How it works": one GSAP timeline, labelled s0…s8, drives the four phones.
 * Autoplays once when half visible; rail buttons seek to the end of a step. Under reduced
 * motion the timeline jumps to its end and every phone is shown in focus.
 */
export function SendFlow() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const font = getComputedStyle(document.documentElement).getPropertyValue('--font-inter').trim() || 'system-ui';
    let morphA: ParticleMorph | null = null;
    let morphB: ParticleMorph | null = null;
    let timeline: gsap.core.Timeline | null = null;
    let io: IntersectionObserver | null = null;
    let disposed = false;

    (async () => {
      await document.fonts.ready;
      if (disposed) return;
      const colors = { textColor: '#ffffff', inkColor: '#0a0f14', panelColor: '#ffffff' };
      const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector<T>(sel)!;
      morphA = new ParticleMorph(q<HTMLCanvasElement>('[data-morph="a"]'), {
        text: MESSAGE,
        seed: MESSAGE,
        font,
        ...colors,
      });
      morphB = new ParticleMorph(q<HTMLCanvasElement>('[data-morph="b"]'), {
        text: MESSAGE,
        seed: MESSAGE,
        font,
        ...colors,
      });
      morphA.draw(0);
      morphB.draw(1);

      const l = {
        camA: q('[data-l="camA"]'),
        viewfinder: q('[data-l="viewfinder"]'),
        shutter: q('[data-l="shutter"]'),
        flash: q('[data-l="flash"]'),
        photoA: q('[data-l="photoA"]'),
        net: q('[data-l="net"]'),
        token: q('[data-l="token"]'),
        photoB: q('[data-l="photoB"]'),
        camB: q('[data-l="camB"]'),
        scanner: q('[data-l="scanner"]'),
        scanline: q('[data-l="scanline"]'),
        morphB: q('[data-morph="b"]'),
        idleB: q('[data-l="idleB"]'),
        services: q('[data-l="services"]'),
      };
      const rail = q('[data-rail]');
      const pa = { p: 0 };
      const pb = { p: 1 };

      const t = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.inOut' },
        onComplete: () => setPlaying(false),
        onUpdate: () => {
          const now = t.time();
          let i = 0;
          while (t.labels[`s${i + 1}`] !== undefined && now >= t.labels[`s${i + 1}`]) i++;
          const a = t.labels[`s${i}`] ?? 0;
          const b = t.labels[`s${i + 1}`] ?? t.duration();
          rail.style.setProperty('--sp', String(Math.min(1, Math.max(0, (now - a) / (b - a || 1)))));
        },
      });
      timeline = t;
      const mark = (i: number, at: string | number) => {
        t.addLabel(`s${i}`, at).call(() => setStep(i), undefined, `s${i}`);
      };

      t.set([l.viewfinder, l.flash, l.photoA, l.token, l.photoB, l.scanner, l.morphB], { autoAlpha: 0 })
        .set(l.idleB, { autoAlpha: 1 })
        .set([l.camA, l.camB, l.net], { '--on': 0 })
        .set(l.services, { '--on': 0 });
      mark(0, 0);
      t.to({}, { duration: 1.8 });
      // 1 Encrypt: text dissolves into the image
      mark(1, '>');
      t.to(pa, { p: 1, duration: 1.8, ease: 'power1.inOut', onUpdate: () => morphA!.draw(pa.p) }, 's1');
      // 2 Camera
      mark(2, '>+0.3');
      t.to(l.camA, { '--on': 1, duration: 0.4 }, 's2').to(l.viewfinder, { autoAlpha: 1, duration: 0.6 }, 's2');
      t.to({}, { duration: 0.9 });
      // 3 Photo
      mark(3, '>');
      t.to(l.shutter, { scale: 0.82, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 's3')
        .to(l.flash, { autoAlpha: 1, duration: 0.06, ease: 'none' }, 's3+=0.1')
        .to(l.flash, { autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, '>');
      // 4 Captured
      mark(4, 's3+=0.6');
      t.to(l.viewfinder, { autoAlpha: 0, duration: 0.4 }, 's4')
        .to(l.camA, { '--on': 0, duration: 0.4 }, 's4')
        .fromTo(
          l.photoA,
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' },
          's4+=0.2',
        );
      // 5 Send
      mark(5, '>+0.6');
      t.to(l.net, { '--on': 1, duration: 0.3 }, 's5')
        .fromTo(l.token, { autoAlpha: 0, '--t': 0 }, { autoAlpha: 1, duration: 0.2 }, 's5')
        .to(l.token, { '--t': 1, duration: 1.5, ease: 'power2.inOut' }, 's5+=0.1')
        .to(l.token, { autoAlpha: 0, duration: 0.2 }, '>')
        .fromTo(l.photoB, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '<');
      // 6 Your choice of app
      mark(6, '>');
      t.to(l.services, { '--on': 1, duration: 0.4 }, 's6');
      t.to({}, { duration: 1.4 });
      // 7 Scan
      mark(7, '>');
      t.to(l.net, { '--on': 0, duration: 0.3 }, 's7')
        .to(l.camB, { '--on': 1, duration: 0.4 }, 's7')
        .to(l.idleB, { autoAlpha: 0, duration: 0.3 }, 's7')
        .to(l.scanner, { autoAlpha: 1, duration: 0.4 }, 's7')
        .fromTo(
          l.scanline,
          { '--y': 0 },
          { '--y': 1, duration: 0.7, repeat: 2, yoyo: true, ease: 'sine.inOut' },
          's7+=0.3',
        );
      // 8 Read: the image turns back into text
      mark(8, '>+0.2');
      t.to(l.scanner, { autoAlpha: 0, duration: 0.3 }, 's8')
        .to(l.camB, { '--on': 0, duration: 0.3 }, 's8')
        .set(l.morphB, { autoAlpha: 1 }, 's8')
        .fromTo(
          pb,
          { p: 1 },
          { p: 0, duration: 1.8, ease: 'power1.inOut', onUpdate: () => morphB!.draw(pb.p) },
          's8+=0.1',
        );
      t.to({}, { duration: 1.2 });

      l.token.dataset.vertical = window.matchMedia('(max-width: 860px)').matches ? 'true' : 'false';
      t.progress(0).pause();
      tl.current = t;

      if (mq.matches) {
        t.progress(1);
        setStep(SEND_STEPS.length - 1);
        return;
      }
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && t.progress() === 0) {
            t.play();
            setPlaying(true);
          }
        },
        { threshold: 0.5 },
      );
      io.observe(el);
    })();

    return () => {
      disposed = true;
      io?.disconnect();
      timeline?.kill();
      morphA?.dispose();
      morphB?.dispose();
    };
  }, []);

  const toggle = useCallback(() => {
    const t = tl.current;
    if (!t) return;
    if (t.progress() === 1) {
      t.restart();
      setPlaying(true);
    } else if (t.isActive()) {
      t.pause();
      setPlaying(false);
    } else {
      t.play();
      setPlaying(true);
    }
  }, []);

  const seek = useCallback((i: number) => {
    const t = tl.current;
    if (!t) return;
    t.pause();
    setPlaying(false);
    const next = t.labels[`s${i + 1}`];
    t.seek(next !== undefined ? next - 0.01 : t.duration(), false);
    setStep(i);
  }, []);

  // Keep the current rail button in view when the rail scrolls sideways (small screens).
  useEffect(() => {
    const rail = root.current?.querySelector<HTMLElement>('[data-rail]');
    const cur = rail?.querySelector<HTMLElement>('[aria-current="step"]');
    if (rail && cur && rail.scrollWidth > rail.clientWidth)
      rail.scrollTo({ left: cur.offsetLeft - rail.clientWidth / 2 + cur.offsetWidth / 2, behavior: 'smooth' });
  }, [step]);

  const cur = SEND_STEPS[step];
  const focus = reduced ? ALL : cur.focus;
  const ended = step === SEND_STEPS.length - 1 && !playing;
  const f = (s: Slot) => (focus.includes(s) ? 'on' : 'off');

  return (
    <div className={css.comm} ref={root}>
      <div className={css.stage} id="comm-stage">
        <div className={`${css.slot} ${css.offA}`} data-focus={f('offA')}>
          <Device kind="vault" label="Vault A" sublabel="Offline" mode="Ben">
            <canvas data-morph="a" className={css.morph} aria-hidden="true" />
          </Device>
        </div>
        <div className={`${css.link} ${css.camA}`} data-l="camA" aria-hidden="true">
          <span>Photo</span>
        </div>
        <div className={`${css.slot} ${css.onA}`} data-focus={f('onA')}>
          <Device kind="online" label="Courier A" sublabel="Online">
            <Chat />
            <div className={css.layer} data-l="photoA">
              <PhotoBubble />
            </div>
            <div className={`${css.layer} ${css.camera}`} data-l="viewfinder">
              <div className={css.frame}>
                <PseudoQr seed={MESSAGE} size={21} className={css.camQr} />
              </div>
              <span className={css.shutter} data-l="shutter" />
            </div>
            <div className={`${css.layer} ${css.flash}`} data-l="flash" />
          </Device>
        </div>
        <div className={`${css.link} ${css.net}`} data-l="net" aria-hidden="true">
          <span className={css.netLabel}>Internet</span>
          <i className={css.token} data-l="token">
            <PseudoQr seed={MESSAGE} size={21} className={css.tokenQr} />
          </i>
        </div>
        <div className={`${css.slot} ${css.onB}`} data-focus={f('onB')}>
          <Device kind="online" label="Courier B" sublabel="Online">
            <Chat />
            <div className={css.layer} data-l="photoB">
              <PhotoBubble incoming />
            </div>
          </Device>
        </div>
        <div className={`${css.link} ${css.camB}`} data-l="camB" aria-hidden="true">
          <span>Scan</span>
        </div>
        <div className={`${css.slot} ${css.offB}`} data-focus={f('offB')}>
          <Device kind="vault" label="Vault B" sublabel="Offline" mode="Anna">
            <div className={`${css.layer} ${css.idle}`} data-l="idleB">
              <Glyph className={css.mark} />
            </div>
            <div className={`${css.layer} ${css.scanner}`} data-l="scanner">
              <div className={css.scanFrame}>
                <PseudoQr seed={MESSAGE} size={21} className={css.camQr} />
                <span className={css.scanline} data-l="scanline" />
              </div>
            </div>
            <canvas data-morph="b" className={css.morph} aria-hidden="true" />
          </Device>
        </div>
      </div>
      <div className={css.below}>
        <p className={css.caption} aria-live={playing ? 'off' : 'polite'}>
          <span className={css.stepNo}>{String(step + 1).padStart(2, '0')}</span>
          <strong>{cur.title}.</strong> {cur.caption}
        </p>
        <ul className={css.services} data-l="services" aria-label="Examples of apps that can send photos">
          {SERVICES.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className={css.servicesNote}>
          Examples. The image must arrive sharp enough to scan; some apps compress photos.
        </p>
        <div className={css.controls}>
          {!reduced && (
            <button type="button" className={`btn btn-secondary btn-sm ${css.play}`} onClick={toggle}>
              {playing ? 'Pause' : ended ? 'Replay' : 'Play'}
            </button>
          )}
          <ol className={css.rail} aria-label="Sending steps" data-rail data-scroll-x>
            {SEND_STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === step ? 'step' : undefined}
                  data-done={i < step}
                  aria-controls="comm-stage"
                  onClick={() => seek(i)}
                >
                  <span className="sr-only">Step </span>
                  <span className={css.railNo}>{i + 1}</span>
                  <span className="sr-only">:</span> <span className={css.railTitle}>{s.title}</span>
                  <i className={css.railFill} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
