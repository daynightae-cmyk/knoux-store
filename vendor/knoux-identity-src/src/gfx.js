/* Shared helpers: a resource ledger (so destroy() frees everything) and small textures. */
import * as T from 'three';

export function createLedger() {
  const set = new Set();
  return {
    add: (r) => { set.add(r); return r; },
    dispose() { set.forEach((r) => r.dispose && r.dispose()); set.clear(); },
    get size() { return set.size; },
  };
}
/* colour passed straight to a custom shader (no linear conversion) */
export const raw = (hex) => new T.Color().setHex(hex, T.LinearSRGBColorSpace);

export function canvasTexture(L, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = L.add(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export const glowTexture = (L) => canvasTexture(L, 64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
