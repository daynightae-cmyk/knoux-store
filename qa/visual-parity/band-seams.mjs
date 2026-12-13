import sharp from 'sharp';

// List every horizontal seam (band boundary) in an image, as absolute y and as
// a fraction of the content height. Used to align the vertical rhythm of the
// live screen with the approved reference.
// Usage: node band-seams.mjs <image> [contentLeft]

const file = process.argv[2];
const left = Number(process.argv[3] || 0);
const W = 1200;

const meta = await sharp(file).metadata();
const H = Math.round(meta.height * (W / meta.width));
const cropW = Math.max(40, W - Math.round((left / meta.width) * W));

const { data } = await sharp(file)
  .resize(W, H, { fit: 'fill' })
  .removeAlpha()
  .extract({ left: Math.round((left / meta.width) * W), top: 0, width: cropW, height: H })
  .raw()
  .toBuffer({ resolveWithObject: true });

const L = (x, y) => {
  const i = (y * cropW + x) * 3;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};

const e = new Float64Array(H);
for (let y = 1; y < H - 1; y++) {
  let acc = 0;
  for (let x = 0; x < cropW; x++) acc += Math.abs(L(x, y + 1) - L(x, y - 1));
  e[y] = acc / cropW;
}
const s = new Float64Array(H);
for (let y = 0; y < H; y++) {
  let acc = 0, n = 0;
  for (let k = -2; k <= 2; k++) { const j = y + k; if (j >= 0 && j < H) { acc += e[j]; n++; } }
  s[y] = acc / n;
}
const mean = s.reduce((a, b) => a + b, 0) / H;
const seams = [];
for (let y = 3; y < H - 3; y++) {
  if (s[y] > mean * 1.5 && s[y] >= s[y - 1] && s[y] >= s[y + 1]) seams.push([y, s[y]]);
}
console.log(`image ${meta.width}x${meta.height}; content col x>=${left}; analysed ${cropW}x${H}; meanEdge=${mean.toFixed(1)}`);
for (const [y, v] of seams) {
  console.log(`  y=${String(Math.round((y / H) * meta.height)).padStart(4)}  ${(100 * y / H).toFixed(1).padStart(5)}%  energy=${v.toFixed(1)}`);
}