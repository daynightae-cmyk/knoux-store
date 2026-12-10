export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/** Deterministic Mulberry32 stream: resize/replay never changes the identity. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** x is the particle's horizontal position inside the authentic wordmark. */
export function assemblyAt(x: number, progress: number): number {
  return smoothstep((clamp01(progress) - clamp01(x) * 0.68) / 0.32);
}

/** The left edge disperses first; the final X and period linger for a beat. */
export function dissolutionAt(x: number, progress: number): number {
  return smoothstep((clamp01(progress) - clamp01(x) * 0.55) / 0.45);
}

export function particleBudget(width: number, cores: number): number {
  if (width < 520 || cores <= 4) return 720;
  if (width < 960 || cores <= 8) return 1_250;
  return 1_900;
}
