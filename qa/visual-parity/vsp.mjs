// Visual Structural Parity (VSP) v1.0 — an independent, frozen rubric.
//
// Purpose: measure whether a live screen reproduces the *composition* of its
// approved reference — section distribution, sizes, positions, visual sequence
// and whitespace — without being dominated by artwork or copy differences the
// way a pixel metric (SSIM) is. Weights and tolerances are fixed here and must
// not be tuned per surface; any change requires a version bump plus a re-run of
// every surface so the number stays comparable.
//
// Rubric (0..100), all computed on the fair content canvas of both sides:
//   bandAlign  40%  for every structural boundary in the reference, the distance
//                   to the nearest live boundary. Full marks at 0% error, zero at
//                   >= 5% of the canvas height.
//   massMatch  20%  the height of each section between consecutive boundaries,
//                   compared as a fraction of the canvas. Full marks at 0
//                   difference, zero at >= 35% mean relative difference.
//   columns    20%  Pearson correlation of the horizontal content-density
//                   profile — where visual weight sits left/right.
//   space      20%  IoU of a 24x14 occupied-cell grid — the whitespace skeleton.
//
// Cropping is identical to parity-score.mjs: the reference's own sidebar and
// status rail are found by their seams, the live shell by DOM geometry, so both
// canvases cover the same thing.
//
// Usage:
//   node qa/visual-parity/vsp.mjs --ref <png> --base <url> --route <path> \
//        --out <dir> --label <name>

import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const VERSION = 'v1.0';
const argv = process.argv.slice(2);
const arg = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : d;
};
const refPath = arg('ref');
const base = arg('base', 'http://localhost:3400');
const route = arg('route', '/');
const outDir = arg('out', '.');
const label = arg('label', 'live');
const cropMode = arg('crop', 'shell');
if (!['shell', 'full'].includes(cropMode)) throw new Error('--crop must be shell or full');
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
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
const shot = await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
const chrome = await page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const rail = r('#dev-sidebar');
  const top = r('.dev-shell__top');
  const foot = r('footer.dev-status-rail');
  const mast = r('[class*="masthead"]');
  return {
    railW: rail ? Math.round(rail.width) : 0,
    topH: top ? Math.round(top.height) : 0,
    footH: foot ? Math.round(foot.height) : 0,
    mastH: mast ? Math.round(mast.height) : 0,
  };
});
await browser.close();

async function seamImage(buf, w) {
  const m = await sharp(buf).resize(w, null).greyscale().raw().toBuffer({ resolveWithObject: true });
  return { data: m.data, w: m.info.width, h: m.info.height };
}
function smooth5(arr) {
  const out = new Float64Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    let s = 0, n = 0;
    for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j < arr.length) { s += arr[j]; n++; } }
    out[i] = s / n;
  }
  return out;
}
function seamX(img, maxFrac, fullW) {
  const { data, w, h } = img;
  const e = new Float64Array(w);
  for (let x = 1; x < w - 1; x++) {
    let a = 0;
    for (let y = 0; y < h; y++) a += Math.abs(data[y * w + x + 1] - data[y * w + x - 1]);
    e[x] = a / h;
  }
  const s = smooth5(e);
  let best = 0, bestX = 0;
  for (let x = Math.floor(w * 0.04); x < Math.floor(w * maxFrac); x++) if (s[x] > best) { best = s[x]; bestX = x; }
  return Math.round((bestX + 1) * (fullW / w));
}
function seamY(img, fromFrac, fullH) {
  const { data, w, h } = img;
  const e = new Float64Array(h);
  for (let y = 1; y < h - 1; y++) {
    let a = 0;
    for (let x = 0; x < w; x++) a += Math.abs(data[(y + 1) * w + x] - data[(y - 1) * w + x]);
    e[y] = a / w;
  }
  const s = smooth5(e);
  let best = 0, bestY = h;
  for (let y = Math.floor(h * fromFrac); y < h - 1; y++) if (s[y] > best) { best = s[y]; bestY = y; }
  return Math.round(bestY * (fullH / h));
}

const refSmall = await seamImage(refBuf, 836);
const refCrop = cropMode === 'full' ? { left: 0, top: 0, width: W, height: H } : {
  left: seamX(refSmall, 0.34, W),
  top: 0,
  width: 0,
  height: Math.min(H, seamY(refSmall, 0.86, H)),
};
refCrop.width = W - refCrop.left;
const liveCrop = cropMode === 'full' ? { left: 0, top: 0, width: W, height: H } : {
  left: Math.min(W - 100, chrome.railW),
  top: Math.min(H - 100, chrome.topH + chrome.mastH),
  width: 0,
  height: 0,
};
liveCrop.width = W - liveCrop.left;
liveCrop.height = H - liveCrop.top - Math.min(H - liveCrop.top - 100, chrome.footH);

const refCanvas = await sharp(refBuf).extract(refCrop).toBuffer();
const liveCanvas = await sharp(shot).extract(liveCrop).toBuffer();

const CW = liveCrop.width;
const CH = liveCrop.height;
const AW = 480;
const AH = Math.round((480 * CH) / CW);

async function grey(buf) {
  const { data, info } = await sharp(buf).resize(AW, AH, { fit: 'fill' }).greyscale().removeAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
async function rgb(buf) {
  const { data, info } = await sharp(buf).resize(AW, AH, { fit: 'fill' }).removeAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

const refG = await grey(refCanvas);
const liveG = await grey(liveCanvas);
const refC = await rgb(refCanvas);
const liveC = await rgb(liveCanvas);

// ---------- structural boundaries ------------------------------------------
function boundaries(img) {
  const { data, w, h } = img;
  const e = new Float64Array(h);
  for (let y = 1; y < h - 1; y++) {
    let a = 0;
    for (let x = 0; x < w; x++) a += Math.abs(data[(y + 1) * w + x] - data[(y - 1) * w + x]);
    e[y] = a / w;
  }
  const s = smooth5(e);
  const mean = s.reduce((a, b) => a + b, 0) / h;
  const peaks = [];
  for (let y = 2; y < h - 2; y++) {
    if (s[y] > mean * 1.35 && s[y] >= s[y - 1] && s[y] >= s[y + 1]) peaks.push([y, s[y]]);
  }
  // cluster peaks closer than 1.2% of height, keep the strongest of each cluster
  const minGap = Math.max(2, Math.round(h * 0.012));
  const merged = [];
  for (const p of peaks) {
    const last = merged[merged.length - 1];
    if (last && p[0] - last[0] <= minGap) {
      if (p[1] > last[1]) merged[merged.length - 1] = p;
    } else merged.push(p);
  }
  // keep the ten strongest, then return sorted by position as fractions
  const top = merged.slice().sort((a, b) => b[1] - a[1]).slice(0, 10).sort((a, b) => a[0] - b[0]);
  return top.map(([y]) => y / h);
}
const refB = boundaries(refG);
const liveB = boundaries(liveG);

// ---------- bandAlign --------------------------------------------------------
let errSum = 0;
const pairs = [];
for (const rb of refB) {
  let best = 1;
  let bv = 0;
  for (const lb of liveB) {
    const d = Math.abs(lb - rb);
    if (d < best) { best = d; bv = lb; }
  }
  errSum += best;
  pairs.push({ ref: rb, live: bv, err: best });
}
const meanErr = refB.length ? errSum / refB.length : 1;
const bandAlign = 100 * Math.max(0, Math.min(1, 1 - meanErr / 0.05));

// ---------- massMatch --------------------------------------------------------
const segs = (bs) => {
  const out = [];
  const pts = [0, ...bs, 1];
  for (let i = 1; i < pts.length; i++) out.push(pts[i] - pts[i - 1]);
  return out;
};
const refSegs = segs(refB);
const liveSegs = segs(liveB);
const n = Math.min(refSegs.length, liveSegs.length);
let massDiff = 0;
for (let i = 0; i < n; i++) massDiff += Math.abs(refSegs[i] - liveSegs[i]);
massDiff = n ? massDiff / n : 1;
const massMatch = 100 * Math.max(0, Math.min(1, 1 - massDiff / 0.35));

// ---------- columns ----------------------------------------------------------
function contentMask(img) {
  const total = img.w * img.h;
  const hist = new Array(16).fill(0);
  for (let i = 0; i < total; i++) {
    const p = i * 3;
    const l = 0.2126 * img.data[p] + 0.7152 * img.data[p + 1] + 0.0722 * img.data[p + 2];
    hist[Math.min(15, Math.floor(l / 16))]++;
  }
  let bgBin = 0;
  for (let b = 1; b < 16; b++) if (hist[b] > hist[bgBin]) bgBin = b;
  const bg = bgBin * 16 + 8;
  const m = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const p = i * 3;
    const l = 0.2126 * img.data[p] + 0.7152 * img.data[p + 1] + 0.0722 * img.data[p + 2];
    m[i] = Math.abs(l - bg) > 18 ? 1 : 0;
  }
  return m;
}
const refMask = contentMask(refC);
const liveMask = contentMask(liveC);

function colProfile(mask, w, h) {
  const c = new Float64Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c[x] += mask[y * w + x];
  for (let x = 0; x < w; x++) c[x] /= h;
  return c;
}
function pearson(a, b) {
  const n = a.length;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i] - ma, xb = b[i] - mb;
    num += xa * xb; da += xa * xa; db += xb * xb;
  }
  const den = Math.sqrt(da * db);
  return den ? num / den : 1;
}
const colCorr = ((pearson(colProfile(refMask, AW, AH), colProfile(liveMask, AW, AH)) + 1) / 2) * 100;

// ---------- space ------------------------------------------------------------
const GX = 24;
const GY = 14;
function cells(mask) {
  const g = new Uint8Array(GX * GY);
  const cw = AW / GX;
  const chh = AH / GY;
  for (let y = 0; y < GY; y++) {
    for (let x = 0; x < GX; x++) {
      let on = 0, tot = 0;
      for (let py = Math.floor(y * chh); py < Math.floor((y + 1) * chh); py++) {
        for (let px = Math.floor(x * cw); px < Math.floor((x + 1) * cw); px++) {
          tot++; on += mask[py * AW + px];
        }
      }
      g[y * GX + x] = tot && on / tot > 0.10 ? 1 : 0;
    }
  }
  return g;
}
const cr = cells(refMask);
const cl = cells(liveMask);
let inter = 0, union = 0;
for (let i = 0; i < cr.length; i++) {
  if (cr[i] && cl[i]) inter++;
  if (cr[i] || cl[i]) union++;
}
const spaceIoU = union ? (inter / union) * 100 : 100;

const vsp = bandAlign * 0.4 + massMatch * 0.2 + colCorr * 0.2 + spaceIoU * 0.2;

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const report = {
  version: VERSION,
  route,
  cropMode,
  reference: path.basename(refPath),
  canvas: { reference: `${refCrop.width}x${refCrop.height}`, live: `${CW}x${CH}`, normalised: `${AW}x${AH}` },
  scores: {
    bandAlign: +bandAlign.toFixed(1),
    massMatch: +massMatch.toFixed(1),
    columns: +colCorr.toFixed(1),
    space: +spaceIoU.toFixed(1),
    vsp: +vsp.toFixed(1),
  },
  weights: { bandAlign: 0.4, massMatch: 0.2, columns: 0.2, space: 0.2 },
  boundaries: {
    reference: refB.map((v) => +v.toFixed(4)),
    live: liveB.map((v) => +v.toFixed(4)),
    pairs: pairs.map((p) => ({ ref: +p.ref.toFixed(4), live: +p.live.toFixed(4), err: +p.err.toFixed(4) })),
  },
  sections: {
    reference: refSegs.map((v) => `${pct(v)}`),
    live: liveSegs.map((v) => `${pct(v)}`),
  },
};
fs.writeFileSync(path.join(outDir, `${label}-vsp.json`), JSON.stringify(report, null, 2));

const pad = (s, n) => String(s).padEnd(n);
console.log(`${label}  VSP ${vsp.toFixed(1)}`);
console.log('  bandAlign ' + bandAlign.toFixed(1) + '  massMatch ' + massMatch.toFixed(1) +
  '  columns ' + colCorr.toFixed(1) + '  space ' + spaceIoU.toFixed(1));
console.log('  ref boundaries ' + refB.map((v) => pct(v)).join(' '));
console.log('  live boundaries ' + liveB.map((v) => pct(v)).join(' '));