// Proves that the baked nebula still IS the approved nebula.
//
// The page draws public/textures/welcome-nebula.webp. This renders the frozen
// rules in qa/welcome-nebula.css live, renders the texture as the page draws
// it, and measures how far apart the two are.
//
//   node qa/verify-welcome-nebula.mjs
//
// A texture that drifts away from its source fails here, which is the point:
// the texture is allowed to be a picture of the composition, never a different
// composition.

import { readFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { chromium } from '@playwright/test';

const SOURCE = 'qa/welcome-nebula.css';
const TEXTURE = 'public/textures/welcome-nebula.webp';
const MEAN_LIMIT = 2.5;

if (!existsSync(TEXTURE)) {
  console.error(`  FAIL: ${TEXTURE} does not exist. Run qa/bake-welcome-sky.mjs.`);
  process.exit(1);
}

const source = readFileSync(SOURCE, 'utf8');
const texture = `url('data:image/webp;base64,${readFileSync(TEXTURE).toString('base64')}')`;
const VIEWPORT = { width: 1440, height: 900 };

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: VIEWPORT.width + 200, height: VIEWPORT.height * 2 + 300 },
  deviceScaleFactor: 1,
});

// The stage is offset by the six per cent the nebula reaches beyond it, so
// the surface starts at the origin of its capture.
await page.setContent(`<!doctype html>
<html><head><meta charset="utf-8"><style>
${source}
*, *::before, *::after { animation: none !important; transition: none !important; }
html, body { margin: 0; padding: 0; background: transparent; }
.stage {
  position: absolute;
  left: ${VIEWPORT.width * 0.06}px;
  width: ${VIEWPORT.width}px;
  height: ${VIEWPORT.height}px;
}
#live { top: ${VIEWPORT.height * 0.06}px; }
#baked { top: ${VIEWPORT.height * 1.06 + VIEWPORT.height * 0.06}px; }
.baked .nebula {
  background-image: ${texture};
  background-size: 100% 100%;
  background-position: 0 0;
  background-repeat: no-repeat;
}
</style></head>
<body>
<div class="stage" id="live"><div class="nebula"></div></div>
<div class="stage baked" id="baked"><div class="nebula"></div></div>
</body></html>`);

await page.waitForTimeout(400);

const clipOf = async (id) => {
  const rect = await page.evaluate((selector) => {
    const box = document.querySelector(`${selector} .nebula`).getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  }, id);
  return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) };
};

const liveClip = await clipOf('#live');
const bakedClip = await clipOf('#baked');

await page.screenshot({ path: 'D:/Temp/opencode/nebula-live.png', omitBackground: true, captureBeyondViewport: true, clip: liveClip });
await page.screenshot({ path: 'D:/Temp/opencode/nebula-baked.png', omitBackground: true, captureBeyondViewport: true, clip: bakedClip });

await browser.close();

// The page shows these over a near-black sky, so the comparison is made over
// that sky rather than over the alpha channel.
const flatten = async (file) => {
  const { data, info } = await sharp(file)
    .flatten({ background: '#05030c' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, info };
};

const live = await flatten('D:/Temp/opencode/nebula-live.png');
const baked = await flatten('D:/Temp/opencode/nebula-baked.png');

if (live.info.width !== baked.info.width || live.info.height !== baked.info.height) {
  console.error(`  FAIL: the captures differ in size (${live.info.width}x${live.info.height} against ${baked.info.width}x${baked.info.height}).`);
  process.exit(1);
}

let sum = 0;
let max = 0;
let overEight = 0;
let overTwentyFour = 0;
const pixels = live.info.width * live.info.height;
for (let index = 0; index < live.data.length; index += live.info.channels) {
  const difference = Math.max(
    Math.abs(live.data[index] - baked.data[index]),
    Math.abs(live.data[index + 1] - baked.data[index + 1]),
    Math.abs(live.data[index + 2] - baked.data[index + 2]),
  );
  sum += difference;
  if (difference > max) max = difference;
  if (difference > 8) overEight += 1;
  if (difference > 24) overTwentyFour += 1;
}

const mean = sum / pixels;
console.log(`  the baked nebula against a live render of ${SOURCE}`);
console.log(`    the captures:             ${live.info.width}x${live.info.height}`);
console.log(`    mean channel difference:  ${mean.toFixed(2)} / 255  (limit ${MEAN_LIMIT})`);
console.log(`    the largest difference:   ${max} / 255`);
console.log(`    pixels differing by more than 8:  ${((100 * overEight) / pixels).toFixed(2)}%`);
console.log(`    pixels differing by more than 24: ${((100 * overTwentyFour) / pixels).toFixed(2)}%`);

if (mean > MEAN_LIMIT) {
  console.error(`  FAIL: the texture is not the composition it claims to be (mean ${mean.toFixed(2)}).`);
  process.exit(1);
}
console.log('  PASS: the texture is the composition.');
