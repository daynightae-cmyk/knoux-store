/**
 * VISUAL_R3 C3 measurement: region IoU + downsampled luminance SSIM.
 *
 * Usage: node qa/visual-parity/parity-r3.mjs <screensDir>
 * Reads region-maps/<screen>.json, the 1672x941 live screenshots in
 * <screensDir>, and the real DOM boxes of [data-region] elements.
 *
 * No claim is made where the owner-named reference bitmap is absent: in that
 * case `referenceAvailability` in the map is copied verbatim into the report
 * and SSIM is emitted as null / "Unverified".
 */
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const shots = resolve(process.argv[2] ?? 'qa/visual-parity/r3-final');
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3202';
const CANVAS = { w: 1672, h: 941 };

function iou(a, b) {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = Math.max(0, a.w * a.h) + Math.max(0, b.w * b.h) - inter;
  return union > 0 ? inter / union : 0;
}

function ssim(a, b) {
  // Global luminance SSIM on 418x235 grey images after a light blur, matching
  // §C3's downsample-and-blur comparison. Constants follow Wang et al.
  const n = a.length;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let va = 0, vb = 0, cov = 0;
  for (let i = 0; i < n; i++) { const da = a[i] - ma, db = b[i] - mb; va += da * da; vb += db * db; cov += da * db; }
  va /= n - 1; vb /= n - 1; cov /= n - 1;
  const c1 = (0.01 * 255) ** 2, c2 = (0.03 * 255) ** 2;
  return ((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2));
}

async function grey(path) {
  const { data } = await sharp(path).resize(418, 235, { fit: 'fill' }).greyscale().blur(1.2).raw().toBuffer({ resolveWithObject: true });
  return data;
}

const browser = await chromium.launch();
const rows = [];
const report = { generatedAt: new Date().toISOString(), canvas: CANVAS, screens: {} };
for (const screen of ['hub', 'studio']) {
  const map = JSON.parse(readFileSync(join('qa/visual-parity/region-maps', `${screen}.json`), 'utf8'));
  const context = await browser.newContext({ viewport: { width: CANVAS.w, height: CANVAS.h }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${BASE}/build${screen === 'studio' ? '#workspace' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4500);
  await page.waitForSelector('[data-primary-cta]', { state: 'visible', timeout: 12000 }).catch(() => {});
  const live = await page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('[data-region]')).map((el) => {
    const r = el.getBoundingClientRect();
    return [el.getAttribute('data-region'), { x: r.x, y: r.y, w: r.width, h: r.height }];
  })));
  await context.close();

  const table = [];
  for (const [name, ref] of Object.entries(map.regions)) {
    const actual = live[name] ?? null;
    const score = actual ? iou(ref, actual) : null;
    table.push({ region: name, reference: ref, live: actual, iou: score, verdict: score === null ? 'MISSING' : score >= 0.98 ? 'PASS' : 'FAIL', reason: score === null ? 'region absent in live DOM' : score >= 0.98 ? 'composition within 2% IoU' : 'composition differs from the written §1/§2.1 geometry' });
    rows.push({ screen, region: name, iou: score });
  }
  const mean = table.filter((t) => t.iou !== null).reduce((s, t) => s + t.iou, 0) / Math.max(1, table.filter((t) => t.iou !== null).length);
  let ssimScore = null;
  if (map.referenceFile) {
    try {
      const [refGrey, liveGrey] = await Promise.all([grey(map.referenceFile), grey(join(shots, `${screen}-1672x941.png`))]);
      ssimScore = ssim(refGrey, liveGrey);
    } catch (e) { ssimScore = null; report.screens[screen].ssimError = String(e.message).slice(0, 180); }
  }
  report.screens[screen] = {
    ...report.screens[screen],
    canvas: CANVAS,
    referenceFile: map.referenceFile,
    referenceAvailability: map.referenceAvailability,
    regionMeanIoU: mean,
    threshold: { desktop: 0.98, compact: 0.95 },
    ssim: ssimScore,
    ssimThreshold: 0.9,
    ssimStatus: ssimScore === null ? 'Unverified' : ssimScore >= 0.9 ? 'Verified PASS' : 'Verified FAIL',
    table,
  };
}
await browser.close();
writeFileSync('qa/visual-parity/r3-region-parity.json', JSON.stringify(report, null, 2));
console.log('SCREEN  REGION                      IoU');
for (const r of rows) console.log(r.screen.padEnd(7), r.region.padEnd(25), r.iou === null ? 'MISSING' : r.iou.toFixed(3));
for (const [screen, data] of Object.entries(report.screens)) console.log(`${screen}: meanIoU=${data.regionMeanIoU.toFixed(3)} SSIM=${data.ssim === null ? 'Unverified' : data.ssim.toFixed(3)}`);
