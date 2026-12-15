import { darkCells, hashSeed, pseudoQrMatrix } from '@/lib/pseudoQr';

/** Decorative QR-like image (see lib/pseudoQr). Pass `title` only when it should be announced. */
export function PseudoQr({
  seed = 'AIRGAP',
  size = 25,
  className,
  title,
}: {
  seed?: string;
  size?: number;
  className?: string;
  title?: string;
}) {
  const d = darkCells(pseudoQrMatrix(hashSeed(seed), size))
    .map(([r, c]) => `M${c} ${r}h1v1h-1z`)
    .join('');
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={!title || undefined}
      shapeRendering="crispEdges"
    >
      {title && <title>{title}</title>}
      <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  );
}
