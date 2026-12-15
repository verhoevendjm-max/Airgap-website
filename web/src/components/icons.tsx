/** Small shared icons. All decorative: hidden from assistive tech. */
export function ArrowIcon() {
  return (
    <svg
      className="icon icon-arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** The AIR/GAP mark: a 3×3 QR-like grid with the red centre module (see public/brand/airgap-mark.svg). */
export function Glyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" width="1em" height="1em" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="15" height="15" rx="3.5" fill="currentColor" />
      <rect x="24.5" y="6" width="15" height="15" rx="3.5" fill="currentColor" />
      <rect x="43" y="6" width="15" height="15" rx="3.5" fill="currentColor" />
      <rect x="6" y="43" width="15" height="15" rx="3.5" fill="currentColor" />
      <rect x="43" y="43" width="15" height="15" rx="3.5" fill="currentColor" />
      <rect x="24.5" y="24.5" width="15" height="15" rx="3.5" fill="#e1262c" />
    </svg>
  );
}
