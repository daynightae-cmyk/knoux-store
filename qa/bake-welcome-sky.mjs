// Bakes the approved nebula into a static texture.
//
// The nebula is one element the size of the sky carrying twenty-five radial
// gradients: the corner banks, the star dust, the violet haze. The browser
// evaluates every one of those gradients over every pixel of the element, and
// on a modest GPU that single surface costs more than a third of the opening
// frame budget — measured at 324ms of raster time on the landing of
// 2026-12-04, and it is paid again every time the surface is invalidated.
//
// Baking it turns the surface into one image the compositor can draw without
// touching a pixel of maths.
//
// The bake is not an approximation of the composition: Chromium itself paints
// the frozen rules in qa/welcome-nebula.css, so the texture is what the page
// was already showing. qa/verify-welcome-nebula.mjs proves it by rendering
// the same rules live and diffing the two.
//
//   node qa/bake-welcome-sky.mjs
//
// Output:
//   public/textures/welcome-nebula.webp  the banks, the stars and the dust lanes
//   public/textures/welcome-nebula.json  the manifest that says how it was made

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { chromium } from '@playwright/test';

const SOURCE = 'qa/welcome-nebula.css';
const VIEWPORT = { width: 1440, height: 900 };

const source = readFileSync(SOURCE, 'utf8');

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: VIEWPORT.width + 200, height: VIEWPORT.height + 300 },
  deviceScaleFactor: 1,
});

// The stage is the nebula's containing block, at the canonical scene size.
// The nebula reaches six per cent beyond it on every side, so the stage is
// offset by exactly that much: the surface then starts at the origin of the
// capture, where no clipping can shorten it.
await page.setContent(`<!doctype html>
<html><head><meta charset="utf-8"><style>
${source}
/* The bake is a still frame of the composition. */
*, *::before, *::after { animation: none !important; transition: none !important; }
html, body { margin: 0; padding: 0; background: transparent; }
.stage {
  position: absolute;
  left: ${VIEWPORT.width * 0.06}px;
  top: ${VIEWPORT.height * 0.06}px;
  width: ${VIEWPORT.width}px;
  height: ${VIEWPORT.height}px;
}
</style></head>
<body><div class="stage"><div class="nebula" id="nebula"></div></div></body></html>`);

await page.waitForTimeout(400);

const box = await page.evaluate(() => {
  const rect = document.getElementById('nebula').getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
});

await page.screenshot({
  path: 'D:/Temp/opencode/welcome-nebula.png',
  omitBackground: true,
  captureBeyondViewport: true,
  clip: { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) },
});

await browser.close();

mkdirSync('public/textures', { recursive: true });
const webp = 'public/textures/welcome-nebula.webp';
const info = await sharp('D:/Temp/opencode/welcome-nebula.png')
  .webp({ quality: 88, alphaQuality: 100, effort: 6 })
  .toFile(webp);

writeFileSync(
  'public/textures/welcome-nebula.json',
  `${JSON.stringify({
    width: info.width,
    height: info.height,
    viewport: VIEWPORT,
    bakedAt: new Date().toISOString(),
    source: 'qa/bake-welcome-sky.mjs',
    rules: SOURCE,
    verifier: 'qa/verify-welcome-nebula.mjs',
    note: 'Chromium painted the frozen rules themselves. Re-run the bake after changing qa/welcome-nebula.css.',
  }, null, 2)}\n`,
);

console.log(`  baked ${webp}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)}KB`);
