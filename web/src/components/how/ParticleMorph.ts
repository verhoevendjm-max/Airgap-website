import { hashSeed, lcg, pseudoQrMatrix } from '@/lib/pseudoQr';

/** 0..1 smoothstep between edges a and b. */
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Opts = { text: string; seed: string; font: string; textColor: string; inkColor: string; panelColor: string };
type Particle = { fx: number; fy: number; tx: number; ty: number; d: number; j: number };

const GRID = 42;

/** Sample text into a 42×42 grid of lit cells. */
function textCells(text: string, font: string): Array<[number, number]> {
  const c = document.createElement('canvas');
  c.width = c.height = 420;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let px = 160;
  g.font = `700 ${px}px ${font}`;
  while (g.measureText(text).width > 378 && px > 20) {
    px -= 4;
    g.font = `700 ${px}px ${font}`;
  }
  g.fillText(text, 210, 210);
  const data = g.getImageData(0, 0, 420, 420).data;
  const out: Array<[number, number]> = [];
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++)
      if (data[(420 * Math.floor((y + 0.5) * 10) + Math.floor((x + 0.5) * 10)) * 4 + 3] > 120) out.push([x, y]);
  return out;
}

/** Dark cells of the 21×21 pseudo-QR, each doubled to fill the 42 grid. */
function qrCells(seed: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  pseudoQrMatrix(hashSeed(seed), 21).forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) out.push([2 * x, 2 * y], [2 * x + 1, 2 * y], [2 * x, 2 * y + 1], [2 * x + 1, 2 * y + 1]);
    }),
  );
  return out;
}

/**
 * Canvas illustration: a word dissolves into particles that settle into a QR-like image.
 * draw(0) shows the text, draw(1) the image. Purely decorative.
 */
export class ParticleMorph {
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private progress = 0;
  private ro: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: Opts,
  ) {
    this.ctx = canvas.getContext('2d')!;
    const rnd = lcg(hashSeed(opts.text + opts.seed));
    const order = (p: [number, number]) => p[0] + 0.35 * p[1] + 6 * rnd();
    const from = [...textCells(opts.text, opts.font)].sort((a, b) => order(a) - order(b));
    const to = [...qrCells(opts.seed)].sort((a, b) => order(a) - order(b));
    const n = Math.max(from.length, to.length);
    for (let i = 0; i < n; i++) {
      const f = from[Math.floor((i / n) * from.length)];
      const t = to[Math.floor((i / n) * to.length)];
      this.particles.push({ fx: f[0], fy: f[1], tx: t[0], ty: t[1], d: 0.35 * rnd(), j: 2 * rnd() - 1 });
    }
    this.ro = new ResizeObserver(() => this.draw(this.progress));
    this.ro.observe(canvas);
  }

  draw(p: number) {
    this.progress = p;
    const { canvas, ctx, opts } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const side = 0.86 * Math.min(w, h);
    const x0 = (w - side) / 2;
    const y0 = (h - side) / 2;
    const pad = 0.06 * side;
    const cell = (side - 2 * pad) / GRID;

    const panel = smoothstep(0.55, 0.95, p);
    if (panel > 0) {
      ctx.globalAlpha = panel;
      ctx.fillStyle = opts.panelColor;
      ctx.beginPath();
      ctx.roundRect(x0, y0, side, side, 0.05 * side);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    const text = 1 - smoothstep(0, 0.08, p);
    if (text > 0) {
      ctx.globalAlpha = text;
      ctx.fillStyle = opts.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let px = 0.38 * side;
      ctx.font = `700 ${px}px ${opts.font}`;
      while (ctx.measureText(opts.text).width > 0.9 * side && px > 8) {
        px -= 1;
        ctx.font = `700 ${px}px ${opts.font}`;
      }
      ctx.fillText(opts.text, w / 2, h / 2);
      ctx.globalAlpha = 1;
    }

    if (p <= 0.02) return;
    const mix = smoothstep(0.5, 0.9, p);
    const a = parseInt(opts.textColor.slice(1), 16);
    const b = parseInt(opts.inkColor.slice(1), 16);
    const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - mix) + ((b >> s) & 255) * mix);
    ctx.fillStyle = `rgb(${ch(16)},${ch(8)},${ch(0)})`;
    ctx.globalAlpha = Math.min(1, p / 0.06);
    for (const q of this.particles) {
      let t = Math.min(1, Math.max(0, (p - q.d) / 0.6));
      t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const arc = Math.sin(Math.PI * t) * q.j * 6;
      const x = q.fx + (q.tx - q.fx) * t + 0.4 * arc;
      const y = q.fy + (q.ty - q.fy) * t - Math.abs(arc);
      const s = cell * (0.7 + 0.3 * t);
      ctx.fillRect(x0 + pad + x * cell + (cell - s) / 2, y0 + pad + y * cell + (cell - s) / 2, s + 0.4, s + 0.4);
    }
    ctx.globalAlpha = 1;
  }

  dispose() {
    this.ro.disconnect();
  }
}
