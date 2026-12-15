'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import css from '@/styles/AnatomyOfPrivacy.module.css';
import { LAYERS, OUTRO_START, layerAt, layerMid } from './anatomy/layers';
import type { AnatomyScene, Tier } from './anatomy/scene';
import type { PixelText } from './anatomy/PixelText';

const POSTER_ALT =
  'Exploded view of the Vault Phone showing five layers: App Lock, protected storage, encryption, network isolation and panic wipe.';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/**
 * Security page: a scroll-driven, sticky 3D exploded view of the Vault Phone. The section is tall;
 * ScrollTrigger maps its scroll progress (0..1) onto the WebGL scene and onto data-layer /
 * data-phase / --p, which the CSS uses to show the matching text panel.
 *
 * Fallback: with reduced motion or no WebGL the section renders statically (poster image and all
 * panels in normal flow). The text is always in the DOM, so it is readable without JavaScript.
 * Performance: three.js and GSAP are only fetched after the first scroll or interaction (see `engaged`).
 * Debug query params: ?anatomy=<0..1> freezes the progress, ?tier=high|low, ?poster=1.
 */
export function AnatomyOfPrivacy() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [mode, setMode] = useState<'live' | 'static'>('live');
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    const ov = overlay.current;
    if (!el || !cv || !ov) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(prefersReduced);
    if (prefersReduced || !hasWebGL()) {
      setMode('static');
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const frozen = params.get('anatomy');
    const tierParam = params.get('tier');
    const narrow = window.matchMedia('(max-width: 899px)');
    const ctx = ov.getContext('2d')!;
    let scene: AnatomyScene | null = null;
    let texts: { intro: PixelText; outro: PixelText } | null = null;
    let disposed = false;
    let stopObserving = () => {};
    const cleanups: Array<() => void> = [];

    const clamp01 = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

    /** 2D overlay: the pixel-text intro and outro titles. */
    const drawOverlay = (p: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = ov.clientWidth;
      const h = ov.clientHeight;
      if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) {
        ov.width = Math.round(w * dpr);
        ov.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!texts) return;
      const small = narrow.matches;
      const introBox = small ? { x: 16, y: 18, w: w - 32, h: 70 } : { x: 0.06 * w, y: 0.07 * h, w: 0.88 * w, h: 110 };
      texts.intro.draw(ctx, introBox, clamp01(0, 0.07, p + 0.02), 1 - clamp01(0.1, 0.14, p));
      texts.outro.draw(
        ctx,
        small ? introBox : { x: 0.25 * w, y: 0.07 * h, w: 0.5 * w, h: 120 },
        clamp01(0.88, 0.96, p),
        1,
      );
    };

    const apply = (p: number) => {
      el.dataset.layer = String(layerAt(p));
      el.dataset.phase = p < LAYERS[0].range[0] ? 'intro' : p >= OUTRO_START ? 'outro' : 'layers';
      el.style.setProperty('--p', String(p));
      drawOverlay(p);
    };

    /**
     * The 3D scene (three.js, ~600 KB) loads on the visitor's first scroll, touch or key press.
     * Until then the poster image shows the same opening frame, so the page paints and becomes
     * interactive without waiting for WebGL.
     */
    const engaged = () =>
      new Promise<void>((resolve) => {
        if (frozen !== null || window.scrollY > 0) return resolve();
        const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
        const go = () => {
          events.forEach((e) => window.removeEventListener(e, go));
          resolve();
        };
        events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
        cleanups.push(() => events.forEach((e) => window.removeEventListener(e, go)));
      });

    const start = async () => {
      await engaged();
      if (disposed) return;
      await document.fonts.ready;
      const [{ gsap }, { ScrollTrigger }, { createAnatomyScene }, { PixelText }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('./anatomy/scene'),
        import('./anatomy/PixelText'),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      if (disposed) return;
      const font = getComputedStyle(document.documentElement).getPropertyValue('--font-inter').trim() || 'system-ui';
      texts = {
        intro: new PixelText([{ text: 'The anatomy of privacy', color: '#ffffff' }], font, 170),
        outro: new PixelText(
          [
            { text: 'AIR', color: '#ffffff' },
            { text: '/', color: '#aab3bc' },
            { text: 'GAP', color: '#ffffff' },
          ],
          font,
          90,
        ),
      };
      const weak = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency || 4) < 4;
      const tier: Tier = tierParam === 'high' || tierParam === 'low' ? tierParam : weak ? 'low' : 'high';
      try {
        scene = createAnatomyScene({
          canvas: cv,
          fonts: { display: font, body: font },
          reducedMotion: false,
          tier,
          layout: () =>
            params.get('poster')
              ? { shiftX: 0, shiftY: 0, distance: 12.5 }
              : narrow.matches
                ? { shiftX: 0, shiftY: -0.2, distance: 16.5 }
                : { shiftX: -0.15, shiftY: 0, distance: 12 },
          onFirstFrame: () => !disposed && setReady(true),
        });
      } catch {
        setMode('static');
        return;
      }
      el.dataset.tier = tier;
      if (frozen !== null) {
        const p = Number(frozen);
        scene.setProgress(p);
        apply(p);
        return;
      }
      trigger.current = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (st) => {
          scene?.setProgress(st.progress);
          apply(st.progress);
        },
        onToggle: (st) => scene?.setActive(st.isActive || Math.abs(st.progress - 0.5) < 0.5),
      });
      const p = trigger.current.progress;
      scene.setProgress(p);
      apply(p);
      // Stop rendering while the section is far off screen.
      const io = new IntersectionObserver(([e]) => scene?.setActive(e.isIntersecting), { rootMargin: '100px' });
      io.observe(el);
      stopObserving = () => io.disconnect();
    };

    const onResize = () => drawOverlay(trigger.current?.progress ?? 0);
    window.addEventListener('resize', onResize);
    start().catch(() => {
      // three.js or GSAP failed to load (offline, blocked): show the static version with all panels.
      if (!disposed) setMode('static');
    });
    return () => {
      disposed = true;
      stopObserving();
      cleanups.forEach((c) => c());
      window.removeEventListener('resize', onResize);
      trigger.current?.kill();
      trigger.current = null;
      scene?.dispose();
    };
  }, []);

  /** Rail: scroll to the middle of a layer's range (or to its card in the static version). */
  const goTo = useCallback(
    (i: number) => {
      const st = trigger.current;
      const el = section.current;
      if (!el) return;
      const behavior = reduced ? 'auto' : 'smooth';
      if (!st) {
        el.querySelector(`[data-layer-card="${i}"]`)?.scrollIntoView({ behavior, block: 'center' });
        return;
      }
      window.scrollTo({ top: st.start + layerMid(i) * (st.end - st.start), behavior });
    },
    [reduced],
  );

  return (
    <section
      ref={section}
      className={`${css.section} ${mode === 'static' ? css.static : ''}`}
      data-ready={ready}
      data-layer="-1"
      data-phase="intro"
      aria-labelledby="anatomy-title"
    >
      <div className={css.sticky}>
        <div className={css.stage}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimiser */}
          <img
            className={css.poster}
            src="/anatomy-poster.webp"
            alt={POSTER_ALT}
            width={1000}
            height={1116}
            fetchPriority="high"
            decoding="async"
          />
          {mode === 'live' && <canvas ref={canvas} className={css.canvas} aria-hidden="true" />}
          {mode === 'live' && <canvas ref={overlay} className={css.overlay} aria-hidden="true" />}
        </div>
        <h2 id="anatomy-title" className={css.title}>
          The anatomy of privacy
        </h2>
        <div className={css.panels}>
          <div className={`${css.panel} ${css.introPanel}`}>
            <p className={css.lead}>Five layers protect what is on the Vault Phone.</p>
            <p className={css.hint}>Scroll to open the phone.</p>
          </div>
          {LAYERS.map((l, i) => (
            <article key={l.id} className={css.panel} data-layer-card={i}>
              <p className={css.no}>{l.no}</p>
              <h3>{l.title}</h3>
              <p className={css.lead}>{l.lead}</p>
              <ul>
                {l.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <span className={`status ${l.status === 'in-app' ? 'status-in-app' : 'status-device'}`}>
                {l.statusLabel}
              </span>
            </article>
          ))}
          <div className={`${css.panel} ${css.outroPanel}`}>
            <p className={css.closing}>Share in secret.</p>
          </div>
        </div>
        <nav className={css.rail} aria-label="Security layers">
          <span className={css.railTrack} aria-hidden="true">
            <i />
          </span>
          <ol>
            {LAYERS.map((l, i) => (
              <li key={l.id}>
                <button type="button" onClick={() => goTo(i)} data-i={i}>
                  <span className={css.railNo}>{l.no}</span>
                  <span className={css.railLabel}>{l.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <p className={css.note}>Conceptual software layers, not separate chips. Illustration, not an app screenshot.</p>
      </div>
    </section>
  );
}
