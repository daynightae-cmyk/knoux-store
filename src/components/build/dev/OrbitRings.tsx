/**
 * OrbitalRings — reusable vector decomposition of the arrival orbit geometry
 * (reference: ChatGPT Image Dec 11, 2026, 02_23_23 AM-5.png / KNOUX Build
 * Command Stage.png). Draws the two perspective ellipse rings and the
 * constellation connector paths that carry the five destination nodes, plus
 * the four lit node stars. Purely decorative; hidden from assistive tech.
 */
const RINGS: ReadonlyArray<{ rx: number; ry: number; opacity: number; rotate?: number }> = [
  { rx: 520, ry: 178, opacity: .5 },
  { rx: 380, ry: 122, opacity: .32, rotate: -7 },
];

const CONNECTORS = [
  'M142 193 420 110 600 270 790 112 1058 193M238 412 430 430 600 270 820 428 962 412',
] as const;

const NODES = [
  { cx: 170, cy: 178, r: 3 },
  { cx: 1030, cy: 190, r: 3 },
  { cx: 190, cy: 390, r: 2.5 },
  { cx: 1010, cy: 382, r: 2.5 },
] as const;

export function OrbitRings({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        {RINGS.map((ring) => (
          <ellipse
            key={`${ring.rx}-${ring.ry}`}
            cx="600"
            cy="270"
            rx={ring.rx}
            ry={ring.ry}
            opacity={ring.opacity}
            transform={ring.rotate ? `rotate(${ring.rotate} 600 270)` : undefined}
          />
        ))}
        {CONNECTORS.map((d) => <path key={d} d={d} opacity=".26" />)}
      </g>
      <g fill="var(--text-1)">
        {NODES.map((node) => <circle key={`${node.cx}-${node.cy}`} {...node} />)}
      </g>
    </svg>
  );
}
