/**
 * Shared pour maths for the Foundry (`/products`, Worlds brief §6.5).
 *
 * One number — `pour`, 0..1 along the time handle idea → alloy → release —
 * drives the 3D scene, the static fallback and the HTML glow together, so the
 * three can never disagree about how hot the metal is.
 */

export function smoothstep(value: number, min: number, max: number): number {
  const x = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export type PourPhase = 'idea' | 'alloy' | 'release';

export function pourState(pour: number): { pour: number; cool: number; heat: number; phase: PourPhase } {
  const p = Math.min(1, Math.max(0, pour));
  const cool = smoothstep(p, 0.66, 0.96);
  const heat = p * (1 - cool * 0.82);
  const phase: PourPhase = p < 0.2 ? 'idea' : cool >= 0.5 ? 'release' : 'alloy'; // NOSONAR S3358: a two-way threshold read, not a nestable condition
  return { pour: p, cool, heat, phase };
}

/**
 * How far along the pour a system's real status sits. A released system is a
 * cooled casting (1); a release candidate is still at the mould (0.64); work
 * in development has only begun to pour (0.34). This is a reading of the
 * audited status — never a fabricated progress figure.
 */
export function pourForStatus(status: string): number {
  switch (status) {
    case 'release-candidate':
      return 0.64;
    case 'in-development':
      return 0.34;
    default:
      return 1;
  }
}

/** Seven sockets on the cast ring, index 0 at the top, clockwise in world space. */
export const SOCKET_ANGLES: readonly number[] = Array.from(
  { length: 7 },
  (_, index) => Math.PI / 2 - (index / 7) * Math.PI * 2,
);
