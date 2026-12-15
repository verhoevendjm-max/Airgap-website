/**
 * Deterministic QR-looking patterns for illustrations. NOT real QR codes and they encode nothing:
 * three finder patterns plus seeded noise, so the same seed always renders the same picture
 * (server and client output match, no hydration mismatch).
 */

/** Park–Miller minimal standard PRNG. */
export function lcg(seed: number): () => number {
  let s = seed % 0x7fffffff || 1;
  return () => (s = (16807 * s) % 0x7fffffff) / 0x7fffffff;
}

/** FNV-1a hash of a string, mapped into the PRNG's seed range. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x1000193);
  }
  return (h >>> 0) % 0x7ffffffe || 1;
}

/** Finder pattern cell value, or null when (row, col) is outside the three finder zones. */
function finderCell(row: number, col: number, size: number): boolean | null {
  for (const [r0, c0] of [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ]) {
    const r = row - r0;
    const c = col - c0;
    if (r >= -1 && r <= 7 && c >= -1 && c <= 7) {
      if (r < 0 || r > 6 || c < 0 || c > 6) return false; // quiet ring
      return Math.min(r, c, 6 - r, 6 - c) !== 1;
    }
  }
  return null;
}

export function pseudoQrMatrix(seed: number, size = 25, density = 0.5): boolean[][] {
  const rnd = lcg(seed);
  const rows: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) row.push(finderCell(r, c, size) ?? rnd() < density);
    rows.push(row);
  }
  return rows;
}

/** [row, col] of every dark module. */
export function darkCells(matrix: boolean[][]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  matrix.forEach((row, r) => row.forEach((on, c) => on && out.push([r, c])));
  return out;
}
