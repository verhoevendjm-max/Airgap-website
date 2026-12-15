import { lcg } from '@/lib/pseudoQr';

type Run = { text: string; color: string };
type Px = { x: number; y: number; sx: number; sy: number; c: string; d: number };

const CELL = 8;

/**
 * Text drawn as a grid of square pixels that fly in from scattered positions.
 * Used for the intro ("The anatomy of privacy") and outro (AIR/GAP) over the 3D scene.
 */
export class PixelText {
  private px: Px[] = [];
  private cols: number;
  private rows: number;

  constructor(runs: Run[], font: string, cols = 150) {
    const probe = document.createElement('canvas').getContext('2d')!;
    probe.font = `700 100px ${font}`;
    const size = (100 * cols * 7.68) / runs.reduce((w, r) => w + probe.measureText(r.text).width, 0);
    const c = document.createElement('canvas');
    this.cols = cols;
    this.rows = Math.ceil((size / CELL) * 1.3);
    c.width = CELL * cols;
    c.height = CELL * this.rows;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.font = `700 ${size}px ${font}`;
    g.textBaseline = 'middle';
    let x = (c.width - runs.reduce((w, r) => w + g.measureText(r.text).width, 0)) / 2;
    const spans: Array<{ from: number; to: number; color: string }> = [];
    for (const r of runs) {
      const w = g.measureText(r.text).width;
      g.fillStyle = '#fff';
      g.fillText(r.text, x, c.height / 2);
      spans.push({ from: x, to: x + w, color: r.color });
      x += w;
    }
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const rnd = lcg(7 * cols + runs.length);
    for (let row = 0; row < this.rows; row++)
      for (let col = 0; col < cols; col++) {
        const sx = Math.floor((col + 0.5) * CELL);
        if (data[(Math.floor((row + 0.5) * CELL) * c.width + sx) * 4 + 3] < 128) continue;
        const color = spans.find((s) => sx >= s.from && sx <= s.to)?.color ?? runs[0].color;
        const angle = rnd() * Math.PI * 2;
        const dist = 0.6 + 1.2 * rnd();
        this.px.push({
          x: col,
          y: row,
          sx: col + Math.cos(angle) * dist * cols * 0.5,
          sy: row + Math.sin(angle) * dist * this.rows * 3,
          c: color,
          d: 0.45 * rnd(),
        });
      }
  }

  /** Draw into box at assembly progress p (0 scattered … 1 assembled) with overall alpha. */
  draw(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, p: number, alpha = 1) {
    if (p <= 0 || alpha <= 0) return;
    const cell = Math.min(box.w / this.cols, box.h / this.rows);
    const x0 = box.x + (box.w - cell * this.cols) / 2;
    const y0 = box.y + (box.h - cell * this.rows) / 2;
    for (const q of this.px) {
      let t = Math.min(1, Math.max(0, (p - q.d) / 0.55));
      t = 1 - Math.pow(1 - t, 3);
      if (t <= 0) continue;
      const x = q.sx + (q.x - q.sx) * t;
      const y = q.sy + (q.y - q.sy) * t;
      ctx.globalAlpha = alpha * Math.min(1, 1.6 * t);
      ctx.fillStyle = q.c;
      const s = cell * (0.55 + 0.37 * t);
      ctx.fillRect(x0 + x * cell + (cell - s) / 2, y0 + y * cell + (cell - s) / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
}
