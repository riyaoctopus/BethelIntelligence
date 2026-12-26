// The site's waving theme, in two quiet forms: a soft edge between sections and a short rule under headings.

/* Lays a wave of `color` (the neighbouring section's colour) over the top or bottom of a section. */
export function WaveEdge({ color = '#ffffff', side = 'bottom' }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-6 w-full sm:h-10 ${side === 'top' ? '-top-px rotate-180' : '-bottom-px'}`}>
      <path d="M0 38 C 220 4 460 62 720 32 S 1180 4 1440 34 L1440 60 L0 60 Z" fill={color} />
    </svg>
  );
}

export function WaveRule({ className = '' }) {
  return (
    <svg viewBox="0 0 72 10" className={`block h-2.5 w-[4.5rem] ${className}`} fill="none" aria-hidden="true">
      <path d="M2 6C10 1 18 1 26 5s16 4 24 0 14-4 20 0" stroke="#f28c28" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
