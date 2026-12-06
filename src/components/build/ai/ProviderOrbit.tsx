'use client';

/**
 * A reusable orbital ring.
 *
 * One core sits at the centre of an ellipse, and each node is placed evenly
 * around it and joined to the core by a spoke. The component is purely a
 * projection of the data it is handed: it decides no state, fetches nothing and
 * holds no opinion about which node should be selected. The router uses it to
 * draw the providers around the route it resolved; the same ring can be handed
 * any other orbit of real nodes.
 *
 * The tones carry meaning, not decoration:
 *   selected   the provider the router chose
 *   accepted   a provider the router kept as a candidate
 *   rejected   a provider the router refused for this request
 *   configured a provider that is configured but not part of this decision
 *   absent     a provider that is present but not configured
 *
 * Nothing here claims a model will be called. A ring of unconfigured providers
 * renders as `absent`, not as a ready fleet.
 */

import { useId } from 'react';
import s from './provider-orbit.module.css';

export type OrbitTone = 'selected' | 'accepted' | 'rejected' | 'configured' | 'absent';

export type OrbitNode = {
  id: string;
  /** Short label drawn on the badge. */
  label: string;
  /** Full, unabbreviated description, exposed as the badge's tooltip. */
  detail: string;
  tone: OrbitTone;
};

export type ProviderOrbitProps = {
  nodes: readonly OrbitNode[];
  coreLabel: string;
  coreDetail: string;
  ariaLabel: string;
  /** True while the router is evaluating; drives the travelling-signal state. */
  routing?: boolean;
  className?: string;
};

const VIEW = { width: 440, height: 236 } as const;
const CENTER = { x: 220, y: 122 } as const;
const ORBIT = { rx: 166, ry: 84 } as const;

/** Keep a badge readable at its fixed size; the full text lives in the tooltip. */
function shorten(label: string, max = 15): string {
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

export function ProviderOrbit({
  nodes,
  coreLabel,
  coreDetail,
  ariaLabel,
  routing = false,
  className,
}: Readonly<ProviderOrbitProps>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const haloId = `po-halo-${uid}`;
  const ringId = `po-ring-${uid}`;

  const shown = nodes.slice(0, 6);
  const count = Math.max(shown.length, 1);

  const placed = shown.map((node, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      node,
      x: CENTER.x + Math.cos(angle) * ORBIT.rx,
      y: CENTER.y + Math.sin(angle) * ORBIT.ry,
    };
  });

  const percent = (value: number, total: number) => `${(value / total) * 100}%`;

  return (
    <figure
      className={`${s.orbit} ${className ?? ''}`.trim()}
      aria-label={ariaLabel}
      data-routing={routing ? 'true' : undefined}
    >
      <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id={haloId}>
            <stop offset="0" stopColor="#f5ecff" stopOpacity="0.85" />
            <stop offset="0.42" stopColor="#c084fc" stopOpacity="0.32" />
            <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.08" />
            <stop offset="0.5" stopColor="#f3e8ff" stopOpacity="0.4" />
            <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <ellipse
          cx={CENTER.x}
          cy={CENTER.y}
          rx={ORBIT.rx}
          ry={ORBIT.ry}
          fill="none"
          stroke={`url(#${ringId})`}
          strokeWidth="1"
        />
        <ellipse
          cx={CENTER.x}
          cy={CENTER.y}
          rx={ORBIT.rx * 0.64}
          ry={ORBIT.ry * 0.64}
          fill="none"
          stroke="#c9a2ff"
          strokeOpacity="0.13"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        {placed.map(({ node, x, y }) => (
          <line
            key={`spoke-${node.id}`}
            x1={CENTER.x}
            y1={CENTER.y}
            x2={x}
            y2={y}
            className={s.spoke}
            data-tone={node.tone}
          />
        ))}
        <circle cx={CENTER.x} cy={CENTER.y} r="54" fill={`url(#${haloId})`} />
      </svg>

      {placed.map(({ node, x, y }) => (
        <span
          key={node.id}
          className={s.node}
          data-tone={node.tone}
          style={{ left: percent(x, VIEW.width), top: percent(y, VIEW.height) }}
          title={node.detail}
        >
          {shorten(node.label)}
        </span>
      ))}

      <span
        className={s.core}
        style={{ left: percent(CENTER.x, VIEW.width), top: percent(CENTER.y, VIEW.height) }}
        title={coreDetail}
      >
        <span className={s.coreLabel}>{shorten(coreLabel, 13)}</span>
        <span className={s.coreDetail}>{shorten(coreDetail, 13)}</span>
      </span>
    </figure>
  );
}