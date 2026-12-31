import stylesShell from './foundry.module.css';
import { SOCKET_ANGLES, pourState } from './pour';

/**
 * The static Foundry (Worlds brief §6.5 fallback).
 *
 * Same geometry as the WebGL scene, drawn as a single vector tableau: a ladle
 * at the top-right, its stream falling into the ring mould at 72% height, and
 * seven sockets where the ingots sit. It reacts to the time handle (heat and
 * cool) so the world still teaches without a canvas, and it has no motion of
 * its own — safe under reduced motion and with WebGL unavailable.
 *
 * Coordinates: an SVG field 1000 units tall centred on the stage; 1 unit =
 * 0.001 × stage height, so `(0, 220)` is the mould at 72% from the top and
 * `(190, -300)` is the ladle at the top-right, matching the 3D frustum.
 */
export function FoundryFallback({ pour, mirrored }: Readonly<{ pour: number; mirrored: boolean }>) {
  const { heat, cool } = pourState(pour);
  const flow = Math.min(1, pour) * (1 - cool * 0.92);

  return (
    <div className={stylesShell.fallback} aria-hidden="true">
      <div className={stylesShell.field}>
        <svg viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid meet" className={stylesShell.art}>
          <defs>
            <radialGradient id="foundry-pool-hot" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stopColor="var(--text-1)" stopOpacity="0.95" />
              <stop offset="38%" stopColor="var(--gold)" stopOpacity="0.9" />
              <stop offset="78%" stopColor="var(--gold)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="foundry-pool-cool" cx="50%" cy="44%" r="52%">
              <stop offset="0%" stopColor="var(--violet-soft)" stopOpacity="0.6" />
              <stop offset="46%" stopColor="var(--brand)" stopOpacity="0.52" />
              <stop offset="82%" stopColor="var(--brand)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="foundry-halo" cx="50%" cy="50%" r="50%">
              <stop offset="58%" stopColor="var(--brand)" stopOpacity="0" />
              <stop offset="76%" stopColor="var(--gold)" stopOpacity="0.36" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="foundry-stream" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.98" />
              <stop offset="55%" stopColor="var(--gold)" stopOpacity="0.86" />
              <stop offset="100%" stopColor="var(--text-1)" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="foundry-steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--violet-soft)" stopOpacity="0.72" />
              <stop offset="46%" stopColor="var(--brand)" stopOpacity="0.42" />
              <stop offset="100%" stopColor="var(--surface-0)" stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id="foundry-ladle-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--text-1)" stopOpacity="0.9" />
              <stop offset="48%" stopColor="var(--gold)" stopOpacity="0.7" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* RTL mirrors the vector field exactly as the WebGL scene does, so
              the ladle rests on the open side opposite the headline. */}
          <g transform={mirrored ? 'scale(-1 1)' : undefined}>
          {/* Three depth rings behind the mould */}
          <g fill="none" stroke="var(--brand)">
            <circle cx="0" cy="220" r="580" strokeOpacity="0.1" strokeWidth="2" />
            <circle cx="0" cy="220" r="460" strokeOpacity="0.15" strokeWidth="2" />
            <circle cx="0" cy="220" r="340" strokeOpacity="0.2" strokeWidth="2" />
          </g>

          {/* Distant dust */}
          <g fill="var(--text-2)" opacity="0.4">
            {[
              [-330, -160], [-260, 60], [-390, 150], [-200, -290], [-90, -360], [60, -220],
              [300, -110], [360, 200], [280, 330], [-300, 380], [-150, 300], [120, 400],
            ].map(([x, y], index) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={index % 3 === 0 ? 2.6 : 1.8} />
            ))}
          </g>

          {/* Ladle — held top-right, mouth pouring lower-left */}
          <g transform="translate(190 -300) rotate(-30)">
            <rect x="30" y="-232" width="17" height="240" rx="8.5" fill="url(#foundry-steel)" stroke="var(--brand)" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="38.5" cy="-246" r="20" fill="none" stroke="var(--gold)" strokeOpacity={0.36 + heat * 0.5} strokeWidth="7" />
            <path
              d="M -70 -46 L 46 -46 Q 64 -46 64 -28 L 64 28 Q 64 46 46 46 L -70 46 Z"
              fill="url(#foundry-steel)"
              stroke="var(--brand)"
              strokeOpacity="0.62"
              strokeWidth="2.4"
            />
            <ellipse cx="-70" cy="0" rx="18" ry="46" fill="var(--bg-0)" stroke="var(--gold)" strokeOpacity={0.42 + heat * 0.5} strokeWidth="3.4" />
            <ellipse cx="-68" cy="0" rx="11" ry="31" fill="var(--gold)" opacity={0.2 + heat * 0.7} />
            <ellipse cx="-70" cy="0" rx="34" ry="62" fill="url(#foundry-ladle-glow)" opacity={0.2 + heat * 0.7} />
          </g>

          {/* The pour */}
          <g fill="none" strokeLinecap="round">
            <path d="M 150 -314 Q 118 50 0 116" stroke="var(--gold)" strokeOpacity="0.18" strokeWidth="30" opacity={flow} />
            <path d="M 150 -314 Q 118 50 0 116" stroke="url(#foundry-stream)" strokeWidth={4 + flow * 11} opacity={flow} />
          </g>
          {/* Impact flare */}
          <ellipse cx="0" cy="112" rx="46" ry="30" fill="url(#foundry-ladle-glow)" opacity={flow * 0.9} />

          {/* The mould */}
          <circle cx="0" cy="220" r="152" fill="url(#foundry-halo)" opacity={0.35 + heat * 0.65} />
          <circle cx="0" cy="220" r="103" fill="url(#foundry-pool-hot)" opacity={Math.min(1, pour * 1.3) * (1 - cool * 0.9)} />
          <circle cx="0" cy="220" r="103" fill="url(#foundry-pool-cool)" opacity={cool} />
          <circle cx="0" cy="220" r="116" fill="none" stroke="var(--brand)" strokeOpacity="0.9" strokeWidth="6" />
          <circle cx="0" cy="220" r="126" fill="none" stroke="var(--gold)" strokeOpacity={0.14 + heat * 0.42} strokeWidth="2" />

          {/* Seven sockets, one around each system's ingot (r = 0.44 world) */}
          <g fill="none">
            {SOCKET_ANGLES.map((angle, index) => (
              <circle
                key={index}
                cx={Math.cos(angle) * 164}
                cy={220 - Math.sin(angle) * 164}
                r="44"
                stroke={index === 0 ? 'var(--gold)' : 'var(--brand)'}
                strokeOpacity={index === 0 ? 0.85 : 0.34}
                strokeWidth="2.4"
              />
            ))}
          </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
