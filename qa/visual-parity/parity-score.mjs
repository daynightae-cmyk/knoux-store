// Visual parity scorer — measures how close a live route is to an approved reference image.
//
// Rubric (documented, reproducible, 0..100):
//   ssim        24%  structural similarity on blurred greyscale (text glyphs neutralised, blocks kept)
//   occupancy   22%  IoU of content-occupancy grid (48x27) — where visual mass sits
//   projection  20%  Pearson correlation of row/column content-density profiles — band alignment
//   palette     19%  64-bin RGB histogram intersection — colour treatment
//   edge        15%  4-bin edge-orientation histogram intersection — panel/card grid rhythm
//
// The score intentionally ignores literal text content (real data differs from mockups by design)
// and measures the visual hierarchy the reference defines.
//
// Usage: node qa/visual-parity/parity-score.mjs --ref <png> --base <url> --route <path> --out <dir> --label <name>

import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};

const refPath = arg('ref');
const base = arg('base', 'http://localhost:3400');
const route = arg('route', '/');
const outDir = arg('out', '.');
const label = arg('label', 'live');
if (!refPath) {
  console.error('missing --ref');
  process.exit(2);
}
fs.mkdirSync(outDir, { recursive: true });

const refBuf = fs.readFileSync(refPath);
const meta = await sharp(refBuf).metadata();
const W = meta.width;
const H = meta.height;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
const shot = await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
const chrome = await page.evaluate(() => {
  const rect = (sel) => {
    const el = document.querySelector(sel);
    return el ? el.getBoundingClientRect() : null;
  };
  const rail = rect('#dev-sidebar');
  const top = rect('.dev-shell__top');
  const foot = rect('footer.dev-status-rail');
  const mast = rect('[class*="masthead"]');
  return {
    railW: rail ? Math.round(rail.width) : 0,
    topH: top ? Math.round(top.height) : 0,
    footH: foot ? Math.round(foot.height) : 0,
    mastH: mast ? Math.round(mast.height) : 0,
  };
});
await browser.close();
const shotPath = path.join(outDir, `${label}-${W}x${H}.png`);
fs.writeFileSync(shotPath, shot);

// ---- content-canvas crops ---------------------------------------------------
// The references ship their own application chrome (sidebar + top bar) while the
// product renders inside the Build shell (rail + top header + status rail). The
// parity gate therefore compares the CONTENT CANVAS of both: everything between
// the navigation chrome and the status chrome. Live bounds come from the DOM;
// reference bounds come from the seams its own chrome is drawn with.
// Seam detection: the reference ships its own sidebar / status rail drawn into
// the pixels, so the content canvas starts at the strongest vertical seam in the
// left third. The strongest horizontal seam in the bottom band is its status rail.
async function seamImage(buf, w) {
  const m = await sharp(buf).resize(w, null).greyscale().raw().toBuffer({ resolveWithObject: true });
  return { data: m.data, w: m.info.width, h: m.info.height };
}
function smooth(arr) {
  const out = new Float64Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    let s = 0;
    let n = 0;
    for (let k = -2; k <= 2; k++) {
      const j = i + k;
      if (j >= 0 && j < arr.length) { s += arr[j]; n++; }
    }
    out[i] = s / n;
  }
  return out;
}
function seamX(img, maxFrac) {
  const { data, w, h } = img;
  const e = new Float64Array(w);
  for (let x = 1; x < w - 1; x++) {
    let acc = 0;
    for (let y = 0; y < h; y++) acc += Math.abs(data[y * w + x + 1] - data[y * w + x - 1]);
    e[x] = acc / h;
  }
  const s = smooth(e);
  let best = 0;
  let bestX = 0;
  for (let x = Math.floor(w * 0.04); x < Math.floor(w * maxFrac); x++) {
    if (s[x] > best) { best = s[x]; bestX = x; }
  }
  return Math.round((bestX + 1) * (W / w));
}
function seamY(img, fromFrac) {
  const { data, w, h } = img;
  const e = new Float64Array(h);
  for (let y = 1; y < h - 1; y++) {
    let acc = 0;
    for (let x = 0; x < w; x++) acc += Math.abs(data[(y + 1) * w + x] - data[(y - 1) * w + x]);
    e[y] = acc / w;
  }
  const s = smooth(e);
  let best = 0;
  let bestY = h;
  for (let y = Math.floor(h * fromFrac); y < h - 1; y++) {
    if (s[y] > best) { best = s[y]; bestY = y; }
  }
  return Math.round(bestY * (H / h));
}
const refSmall = await seamImage(refBuf, 836);
const refLeft = seamX(refSmall, 0.34);
const refBottom = seamY(refSmall, 0.86);
const refCrop = { left: refLeft, top: 0, width: W - refLeft, height: Math.min(H, refBottom) };
const liveLeft = Math.min(W - 100, chrome.railW);
const liveTop = Math.min(H - 100, chrome.topH + chrome.mastH);
const liveBottom = Math.min(H - liveTop - 100, chrome.footH);
const liveCrop = { left: liveLeft, top: liveTop, width: W - liveLeft, height: H - liveTop - liveBottom };

const refCanvas = await sharp(refBuf).extract(refCrop).toBuffer();
const liveCanvas = await sharp(shot).extract(liveCrop).toBuffer();
fs.writeFileSync(path.join(outDir, `${label}-ref-canvas.png`), refCanvas);
fs.writeFileSync(path.join(outDir, `${label}-live-canvas.png`), liveCanvas);

const CW = liveCrop.width;
const CH = liveCrop.height;
const AW = 480;
const AH = Math.round((480 * CH) / CW);

async function prep(buf, opts = {}) {
  let s = sharp(buf).resize(AW, AH, { fit: 'fill' }).removeAlpha();
  if (opts.grey) s = s.greyscale();
  if (opts.blur) s = s.blur(opts.blur);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  return { data, ch: info.channels };
}

const refC = await prep(refCanvas);
const liveC = await prep(liveCanvas);
const refG = await prep(refCanvas, { grey: true, blur: 1.5 });
const liveG = await prep(liveCanvas, { grey: true, blur: 1.5 });
const refE = await prep(refCanvas, { grey: true });
const liveE = await prep(liveCanvas, { grey: true });

const lum = (img, i) => {
  if (img.ch === 1) return img.data[i];
  const p = i * 3;
  return 0.2126 * img.data[p] + 0.7152 * img.data[p + 1] + 0.0722 * img.data[p + 2];
};

function contentMask(img) {
  const n = AW * AH;
  const hist = new Array(16).fill(0);
  for (let i = 0; i < n; i++) hist[Math.min(15, Math.floor(lum(img, i) / 16))]++;
  let bgBin = 0;
  for (let b = 1; b < 16; b++) if (hist[b] > hist[bgBin]) bgBin = b;
  const bg = bgBin * 16 + 8;
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) mask[i] = Math.abs(lum(img, i) - bg) > 18 ? 1 : 0;
  return mask;
}

const refMask = contentMask(refC);
const liveMask = contentMask(liveC);

// occupancy grid IoU
const GX = 48;
const GY = 27;
function grid(mask) {
  const g = new Float64Array(GX * GY);
  const cw = AW / GX;
  const chh = AH / GY;
  for (let y = 0; y < GY; y++) {
    for (let x = 0; x < GX; x++) {
      let on = 0;
      let tot = 0;
      for (let py = Math.floor(y * chh); py < Math.floor((y + 1) * chh); py++) {
        for (let px = Math.floor(x * cw); px < Math.floor((x + 1) * cw); px++) {
          tot++;
          on += mask[py * AW + px];
        }
      }
      g[y * GX + x] = tot ? on / tot : 0;
    }
  }
  return g;
}
const gA = grid(refMask);
const gB = grid(liveMask);
let inter = 0;
let union = 0;
for (let i = 0; i < gA.length; i++) {
  const a = gA[i] > 0.12 ? 1 : 0;
  const b = gB[i] > 0.12 ? 1 : 0;
  if (a && b) inter++;
  if (a || b) union++;
}
const occupancy = union ? (inter / union) * 100 : 100;

// projection profiles
function profiles(mask) {
  const rows = new Float64Array(AH);
  const cols = new Float64Array(AW);
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    rows[y] += mask[y * AW + x];
    cols[x] += mask[y * AW + x];
  }
  for (let y = 0; y < AH; y++) rows[y] /= AW;
  for (let x = 0; x < AW; x++) cols[x] /= AH;
  return { rows, cols };
}
function pearson(a, b) {
  const n = a.length;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i];
    mb += b[i];
  }
  ma /= n;
  mb /= n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i] - ma;
    const xb = b[i] - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  const den = Math.sqrt(da * db);
  return den ? num / den : 1;
}
const pA = profiles(refMask);
const pB = profiles(liveMask);
const projection = ((pearson(pA.rows, pB.rows) + pearson(pA.cols, pB.cols)) / 2 + 1) * 50;

// palette histogram intersection
function palette(img) {
  const h = new Float64Array(64);
  const n = AW * AH;
  for (let i = 0; i < n; i++) {
    const p = i * 3;
    const r = img.data[p] >> 6;
    const g = img.data[p + 1] >> 6;
    const b = img.data[p + 2] >> 6;
    h[r * 16 + g * 4 + b]++;
  }
  let s = 0;
  for (let i = 0; i < 64; i++) s += h[i];
  for (let i = 0; i < 64; i++) h[i] /= s || 1;
  return h;
}
const hA = palette(refC);
const hB = palette(liveC);
let palInter = 0;
for (let i = 0; i < 64; i++) palInter += Math.min(hA[i], hB[i]);
const paletteScore = palInter * 100;

// SSIM on blurred greyscale, 8x8 blocks
function ssim(a, b) {
  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  const B = 8;
  let acc = 0;
  let cnt = 0;
  for (let y = 0; y + B <= AH; y += B) {
    for (let x = 0; x + B <= AW; x += B) {
      let ma = 0;
      let mb = 0;
      for (let dy = 0; dy < B; dy++) for (let dx = 0; dx < B; dx++) {
        ma += a.data[(y + dy) * AW + (x + dx)];
        mb += b.data[(y + dy) * AW + (x + dx)];
      }
      ma /= B * B;
      mb /= B * B;
      let va = 0;
      let vb = 0;
      let cov = 0;
      for (let dy = 0; dy < B; dy++) for (let dx = 0; dx < B; dx++) {
        const xa = a.data[(y + dy) * AW + (x + dx)] - ma;
        const xb = b.data[(y + dy) * AW + (x + dx)] - mb;
        va += xa * xa;
        vb += xb * xb;
        cov += xa * xb;
      }
      va /= B * B - 1;
      vb /= B * B - 1;
      cov /= B * B - 1;
      const num = (2 * ma * mb + C1) * (2 * cov + C2);
      const den = (ma * ma + mb * mb + C1) * (va + vb + C2);
      acc += num / den;
      cnt++;
    }
  }
  return cnt ? (acc / cnt) * 100 : 0;
}
const ssimScore = Math.max(0, ssim(refG, liveG));

// edge orientation histogram
function edgeHist(img) {
  const h = new Float64Array(4);
  for (let y = 1; y < AH - 1; y++) {
    for (let x = 1; x < AW - 1; x++) {
      const i = y * AW + x;
      const gx = img.data[i + 1] - img.data[i - 1];
      const gy = img.data[i + AW] - img.data[i - AW];
      const mag = Math.hypot(gx, gy);
      if (mag < 24) continue;
      let ang = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (ang < 0) ang += 180;
      h[Math.min(3, Math.floor(((ang + 22.5) % 180) / 45))]++;
    }
  }
  let s = 0;
  for (let i = 0; i < 4; i++) s += h[i];
  for (let i = 0; i < 4; i++) h[i] /= s || 1;
  return h;
}
const eA = edgeHist(refE);
const eB = edgeHist(liveE);
let eInter = 0;
for (let i = 0; i < 4; i++) eInter += Math.min(eA[i], eB[i]);
const edgeScore = eInter * 100;

const composite =
  ssimScore * 0.24 + occupancy * 0.22 + projection * 0.2 + paletteScore * 0.19 + edgeScore * 0.15;

// evidence images
const side = await sharp({
  create: { width: CW * 2 + 8, height: CH, channels: 3, background: { r: 20, g: 20, b: 24 } },
})
  .composite([
    { input: await sharp(refCanvas).resize(CW, CH, { fit: 'fill' }).toBuffer(), left: 0, top: 0 },
    { input: await sharp(liveCanvas).resize(CW, CH, { fit: 'fill' }).toBuffer(), left: CW + 8, top: 0 },
  ])
  .png()
  .toBuffer();
fs.writeFileSync(path.join(outDir, `${label}-side-by-side.png`), side);

const overlay = await sharp(refCanvas)
  .resize(CW, CH, { fit: 'fill' })
  .removeAlpha()
  .composite([{ input: await sharp(liveCanvas).resize(CW, CH, { fit: 'fill' }).removeAlpha().toBuffer(), blend: 'over', opacity: 0.5 }])
  .png()
  .toBuffer();
fs.writeFileSync(path.join(outDir, `${label}-overlay.png`), overlay);

const report = {
  route,
  base,
  reference: path.basename(refPath),
  referenceSize: `${W}x${H}`,
  screenshot: path.basename(shotPath),
  crops: { reference: refCrop, live: liveCrop, chrome },
  scores: {
    ssim: +ssimScore.toFixed(1),
    occupancyIoU: +occupancy.toFixed(1),
    projection: +projection.toFixed(1),
    palette: +paletteScore.toFixed(1),
    edgeOrientation: +edgeScore.toFixed(1),
    composite: +composite.toFixed(1),
  },
  weights: { ssim: 0.24, occupancyIoU: 0.22, projection: 0.2, palette: 0.19, edgeOrientation: 0.15 },
  gate90: composite >= 90,
  consoleErrors,
};
fs.writeFileSync(path.join(outDir, `${label}-parity.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
