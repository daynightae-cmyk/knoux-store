import sharp from 'sharp';

// Locate the quiet horizontal gutters in a reference: rows whose edge energy is
// far below the rest. Those are the whitespace bands that separate one section
// from the next, and they define the composition's row grid.
// Usage: node band-gutters.mjs <image> [contentLeft] [window]

const file = process.argv[2];
const left = Number(process.argv[3] || 0);
const win = Number(process.argv[4] || 6);

const meta = await sharp(file).metadata();
const W = 1000;
const H = Math.round(meta.height * (W / meta.width));
const x0 = Math.round((left / meta.width) * W);
const cw = W - x0;

const { data } = await sharp(file).resize(W, H, { fit: 'fill' }).removeAlpha().raw()
  .toBuffer({ resolveWithObject: true });

const L = (x, y) => {
  const i = ( (y * W) + x ) * 3;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};

const e = new Float64Array(H);
for (let y = 1; y < H - 1; y++) {
  let a = 0;
  for (let x = x0; x < W; x++) a += Math.abs(L(x, y + 1) - L(x, y - 1));
  e[y] = a / cw;
}

// rolling mean over `win` rows
const roll = new Float64Array(H);
for (let y = 0; y < H; y++) {
  let s = 0, n = 0;
  for (let k = -win; k <= win; k++) {
    const j = y + k;
    if (j >= 0 && j < H) { s += e[j]; n++; }
  }
  roll[y] = s / n;
}

const sorted = Array.from(roll).sort((a, b) => a - b);
const p15 = sorted[Math.floor(sorted.length * 0.15)];
const p50 = sorted[Math.floor(sorted.length * 0.5)];

// candidate gutters: local minima below the 15th percentile
const cands = [];
for (let y = win; y < H - win; y++) {
  if (roll[y] <= p15 && roll[y] <= roll[y - 1] && roll[y] <= roll[y + 1]) cands.push([y, roll[y]]);
}
const merged = [];
for (const c of cands) {
  const last = merged[merged.length - 1];
  if (last && c[0] - last[0] <= win * 2) {
    if (c[1] < last[1]) merged[merged.length - 1] = c;
  } else merged.push(c);
}

console.log(`image ${meta.width}x${meta.height}; analysed ${cw}x${H}; p15=${p15.toFixed(1)} p50=${p50.toFixed(1)}`);
console.log('quiet gutters (top of section break):');
for (const [y, v] of merged) {
  console.log(`  y=${String(Math.round((y / H) * meta.height)).padStart(4)}  ${(100 * y / H).toFixed(1).padStart(5)}%  edge=${v.toFixed(1)}`);
}