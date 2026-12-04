// Bakes the welcome dust into a static texture.
//
// The dust is a full-viewport surface carrying two turbulence filters and a
// four-stop radial mask. In the browser it is re-rasterised every time the
// backdrop changes — which is every frame, because the sky behind it is
// alive. Measured on the opening, that one surface cost about a third of the
// frame budget. Baking it once turns it into an ordinary image the
// compositor can draw without touching a pixel of maths.
//
//   node qa/bake-welcome-dust.mjs
//
// The bake reproduces the page's own filter chain: two fractal-noise fields
// at the same base frequencies and octave counts, the same colour matrices,
// the same two opacities, and the same four radial mask banks. The noise is
// Perlin, generated here, because the SVG filter is evaluated once at bake
// time instead of once per frame.

import { writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const WIDTH = 600;
const HEIGHT = 400;
const USER_WIDTH = 1200;
const USER_HEIGHT = 800;

/* ------------------------------------------------------------------ noise -- */

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function permutation(seed) {
  const random = mulberry32(seed);
  const base = Array.from({ length: 256 }, (_, index) => index);
  for (let index = 255; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [base[index], base[swap]] = [base[swap], base[index]];
  }
  return Uint8Array.from({ length: 512 }, (_, index) => base[index & 255]);
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

function grad(hash, x, y) {
  switch (hash & 7) {
    case 0: return x + y;
    case 1: return -x + y;
    case 2: return x - y;
    case 3: return -x - y;
    case 4: return x;
    case 5: return -x;
    case 6: return y;
    default: return -y;
  }
}

/** Perlin noise in [-1, 1]. */
function perlin(table, x, y) {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u = fade(xf);
  const v = fade(yf);
  const aa = table[table[xi] + yi];
  const ab = table[table[xi] + yi + 1];
  const ba = table[table[xi + 1] + yi];
  const bb = table[table[xi + 1] + yi + 1];
  const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
  const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);
  return lerp(x1, x2, v);
}

/**
 * The fractal noise the SVG filter produced: octaves at twice the frequency
 * and half the amplitude, mapped so the field sits around one half.
 */
function fractal(table, x, y, baseX, baseY, octaves) {
  let sum = 0;
  let amplitude = 1;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    const frequency = 2 ** octave;
    sum += amplitude * perlin(table, x * baseX * frequency, y * baseY * frequency);
    total += amplitude;
    amplitude *= 0.5;
  }
  return Math.min(1, Math.max(0, 0.5 + 0.5 * (sum / total)));
}

/* ------------------------------------------------------------------- mask -- */

/** The four banks the page masked the dust to. */
const BANKS = [
  { cx: 0.13, cy: 0.15, rx: 0.24, ry: 0.20, solid: 0.30, clear: 0.70 },
  { cx: 0.94, cy: 0.21, rx: 0.22, ry: 0.18, solid: 0.28, clear: 0.70 },
  { cx: 0.98, cy: 0.88, rx: 0.16, ry: 0.15, solid: 0.24, clear: 0.70 },
  { cx: 0.02, cy: 0.72, rx: 0.14, ry: 0.12, solid: 0.20, clear: 0.70 },
];

function maskAlpha(x, y) {
  let alpha = 0;
  for (const bank of BANKS) {
    const radius = Math.hypot((x - bank.cx) / bank.rx, (y - bank.cy) / bank.ry);
    let value = 0;
    if (radius <= bank.solid) value = 1;
    else if (radius < bank.clear) value = 1 - (radius - bank.solid) / (bank.clear - bank.solid);
    if (value > alpha) alpha = value;
  }
  return alpha;
}

/* ----------------------------------------------------------------- bake ---- */

// Layer A: the violet grain. The colour matrix took the noise's own red and
// green channels into the alpha and set a constant colour.
// Layer B: the finer lavender pass, whose alpha came from the blue channel.
const tableAR = permutation(17);
const tableAG = permutation(101);
const tableBB = permutation(41);

const pixels = Buffer.alloc(WIDTH * HEIGHT * 4);
const baseAlpha = 0.68; // the element's own opacity
const fineAlpha = 0.45; // the fine pass, inside the element

for (let row = 0; row < HEIGHT; row += 1) {
  for (let column = 0; column < WIDTH; column += 1) {
    const userX = (column / (WIDTH - 1)) * USER_WIDTH;
    const userY = (row / (HEIGHT - 1)) * USER_HEIGHT;
    const boxX = column / (WIDTH - 1);
    const boxY = row / (HEIGHT - 1);

    const red = fractal(tableAR, userX, userY, 0.006, 0.011, 4);
    const green = fractal(tableAG, userX, userY, 0.006, 0.011, 4);
    const blue = fractal(tableBB, userX, userY, 0.018, 0.03, 3);

    const grain = Math.min(1, 0.85 * red + 0.35 * green);
    const fine = 0.7 * blue;

    // The fine pass sits over the grain, the way the second rect did.
    const alphaFine = fineAlpha * fine;
    const alphaGrain = grain;
    const total = alphaFine + alphaGrain * (1 - alphaFine);
    const mix = total > 0 ? alphaFine / total : 0;

    const redOut = (0.82 * mix + 0.62 * (1 - mix)) * total;
    const greenOut = (0.62 * mix + 0.28 * (1 - mix)) * total;
    const blueOut = (1 * mix + 0.92 * (1 - mix)) * total;

    const mask = maskAlpha(boxX, boxY);
    const alpha = Math.min(1, total * mask * baseAlpha);

    const offset = (row * WIDTH + column) * 4;
    // The texture is screened over the scene, so it is stored straight.
    const scale = total > 0 ? alpha / total : 0;
    pixels[offset] = Math.round(255 * (redOut / (total || 1)));
    pixels[offset + 1] = Math.round(255 * (greenOut / (total || 1)));
    pixels[offset + 2] = Math.round(255 * (blueOut / (total || 1)));
    pixels[offset + 3] = Math.round(255 * scale);
  }
}

mkdirSync('public/textures', { recursive: true });
const webp = 'public/textures/welcome-dust.webp';
const raw = sharp(pixels, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } });
const info = await raw.clone().webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(webp);
writeFileSync(
  'public/textures/welcome-dust.json',
  `${JSON.stringify({
    width: WIDTH,
    height: HEIGHT,
    bakedAt: new Date().toISOString(),
    source: 'qa/bake-welcome-dust.mjs',
    layers: [
      { filter: 'dust-a', baseFrequency: [0.006, 0.011], octaves: 4, seed: 17, colour: [0.62, 0.28, 0.92] },
      { filter: 'dust-b', baseFrequency: [0.018, 0.03], octaves: 3, seed: 41, colour: [0.82, 0.62, 1] },
    ],
    mask: BANKS,
    elementOpacity: baseAlpha,
  }, null, 2)}\n`,
);
console.log(`  baked ${webp}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)}KB`);
