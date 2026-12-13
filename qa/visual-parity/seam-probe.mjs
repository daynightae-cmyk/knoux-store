import sharp from 'sharp';

// Locate the reference's own application chrome by finding the strongest
// straight seams (sidebar edge, top-bar edge, status-rail edge) instead of
// assuming a width. Prints candidates so the numbers can be sanity-checked.

const file = process.argv[2];
const W = 1672;
const meta = await sharp(file).metadata();
const H = Math.round(meta.height * (W / meta.width));
const { data } = await sharp(file).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });

const lum = (x, y) => {
  const i = (y * W + x) * 3;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};

// vertical seam energy: mean |L(x+1,y) - L(x-1,y)| over the full height
function colEnergy(x0, x1) {
  const out = [];
  for (let x = Math.max(1, x0); x < Math.min(W - 1, x1); x++) {
    let acc = 0;
    for (let y = 0; y < H; y += 2) acc += Math.abs(lum(x + 1, y) - lum(x - 1, y));
    out.push([x, acc / (H / 2)]);
  }
  return out;
}
function rowEnergy(y0, y1) {
  const out = [];
  for (let y = Math.max(1, y0); y < Math.min(H - 1, y1); y++) {
    let acc = 0;
    for (let x = 0; x < W; x += 2) acc += Math.abs(lum(x, y + 1) - lum(x, y - 1));
    out.push([y, acc / (W / 2)]);
  }
  return out;
}

const topCols = colEnergy(1, Math.floor(W * 0.38)).sort((a, b) => b[1] - a[1]).slice(0, 6);
const topRows = rowEnergy(1, Math.floor(H * 0.16)).sort((a, b) => b[1] - a[1]).slice(0, 6);
const botRows = rowEnergy(Math.floor(H * 0.86), H - 1).sort((a, b) => b[1] - a[1]).slice(0, 6);

console.log(`size ${W}x${H}`);
console.log('left seams (x, energy):', topCols.map(([x, e]) => `${x}:${e.toFixed(1)}`).join('  '));
console.log('top seams (y, energy): ', topRows.map(([y, e]) => `${y}:${e.toFixed(1)}`).join('  '));
console.log('bottom seams (y, e):   ', botRows.map(([y, e]) => `${y}:${e.toFixed(1)}`).join('  '));