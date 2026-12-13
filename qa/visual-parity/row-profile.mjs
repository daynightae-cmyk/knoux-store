import sharp from 'sharp';

// Print a smoothed per-row content profile so section gutters can be located
// objectively instead of guessed. Usage: node row-profile.mjs <image> [buckets]

const file = process.argv[2];
const BUCKETS = Number(process.argv[3] || 40);

const meta = await sharp(file).metadata();
const W = 640;
const H = Math.max(1, Math.round(meta.height * (W / meta.width)));

const { data, info } = await sharp(file)
  .resize(W, H, { fit: 'fill' })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const h = info.height;
const density = new Float64Array(h);
for (let y = 0; y < h; y++) {
  let content = 0;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const sat = mx === 0 ? 0 : (mx - mn) / mx;
    // edge energy relative to the row's local horizontal neighbours
    if (lum > 60 || sat > 0.30) content++;
  }
  density[y] = content / W;
}

// horizontal edge energy per row (structural detail, ignores flat gradients)
const edges = new Float64Array(h);
for (let y = 1; y < h - 1; y++) {
  let e = 0;
  for (let x = 1; x < W - 1; x++) {
    const i = (y * W + x) * 3;
    const iu = ((y - 1) * W + x) * 3;
    const l = (j) => 0.2126 * data[j] + 0.7152 * data[j + 1] + 0.0722 * data[j + 2];
    e += Math.abs(l(i) - l(iu));
  }
  edges[y] = e / (W - 2);
}

const step = Math.max(1, Math.floor(h / BUCKETS));
console.log(`size ${meta.width}x${meta.height} -> analysed ${W}x${h}; bucket=${step}px`);
console.log('  from%   to%   meanLum  edgeEnergy  bar');
for (let y0 = 0; y0 < h; y0 += step) {
  let dl = 0, ee = 0, n = 0;
  for (let y = y0; y < Math.min(h, y0 + step); y++) { dl += density[y]; ee += edges[y]; n++; }
  dl /= n; ee /= n;
  const bar = '#'.repeat(Math.round(dl * 40));
  console.log(
    `${(100 * y0 / h).toFixed(1).padStart(6)} ${(100 * Math.min(h, y0 + step) / h).toFixed(1).padStart(6)}   ${dl.toFixed(3)}     ${ee.toFixed(1).padStart(6)}   ${bar}`,
  );
}