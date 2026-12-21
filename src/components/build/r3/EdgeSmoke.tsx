'use client';

/**
 * EdgeSmoke — the shared violet/gold edge atmosphere (VISUAL_R3 §3).
 *
 * It is a paint-contained layer BEHIND the content: three large pre-composed
 * gradients, one static SVG turbulence noise texture, and a slow optional
 * transform/opacity drift. No animated filter, no WebGL, no canvas.
 * `pointer-events:none` and `contain:paint` keep it from ever covering a
 * control or affecting layout.
 */
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

export function EdgeSmoke({ className = '' }: { className?: string }) {
  return (
    <div
      className={`r3-smoke ${className}`}
      data-audit-allow-clip="EdgeSmoke is clipped at the frame boundary by design (VISUAL_R3 §3.1); it is a paint-contained decorative layer behind content"
      aria-hidden="true"
      style={{ '--r3-noise': NOISE } as React.CSSProperties}
    >
      <span className="r3-smoke__glow r3-smoke__glow--start" />
      <span className="r3-smoke__glow r3-smoke__glow--end" />
      <span className="r3-smoke__glow r3-smoke__glow--gold" />
      <span className="r3-smoke__grain" />
    </div>
  );
}
