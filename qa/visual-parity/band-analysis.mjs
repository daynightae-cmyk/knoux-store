import sharp from 'sharp';

// Objective band analysis: for each row of the reference, compute the fraction
// of pixels that are "content" (brighter/saturated than the dark background),
// then collapse into contiguous bands separated by low-density gutters. This
// tells us the true vertical proportions of the approved reference without
// relying on subjective visual reads.

const file = process.argv[2];
const W = 1672;

const { data, info } = await sharp(file)
  .resize(W, Math.round((await sharp(file).metadata()).height * (W / (await sharp(file).metadata()).width)), { fit: 'fill' })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const H = info.height;
const rowDensity = new Float64Array(H);
for (let y = 0; y < H; y++) {
  let content = 0;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    // "content" = noticeably brighter than the near-black bg, or saturated
    if (lum > 40 || sat > 0.25) content++;
  }
  rowDensity[y] = content / W;
}

// Find bands: a row is a "gutter" if density < 0.06 (mostly background).
const GUTTER = 0.06;
const bands = [];
let inBand = false, start = 0;
for (let y = 0; y < H; y++) {
  const isContent = rowDensity[y] >= GUTTER;
  if (isContent && !inBand) { inBand = true; start = y; }
  else if (!isContent && inBand) {
    if (y - start >= 12) bands.push([start, y - 1]); // ignore <12px slivers
    inBand = false;
  }
}
if (inBand && H - start >= 12) bands.push([start, H - 1]);

console.log(`REF ${W}x${H}  bands=${bands.length}`);
for (const [a, b] of bands) {
  const h = b - a + 1;
  console.log(`  y ${String(a).padStart(4)}-${String(b).padStart(4)}  h=${String(h).padStart(4)}  ${(100 * a / H).toFixed(1)}%..${(100 * (b + 1) / H).toFixed(1)}%  (${(100 * h / H).toFixed(1)}% of height)`);
}
