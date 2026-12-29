export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const easeOutBack = (v) => { v = clamp(v) - 1; return 1 + v * v * (2.4 * v + 1.4); };
export const mix = (a, b, t) => a + (b - a) * t;
export const bump = (u, a, w) => { const d = (u - a) / w; return Math.exp(-d * d); };
/* deterministic pseudo-random, so lightning and particles are reproducible */
export const rand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
