// Pilot visual gate (mandate §16 + v2 doc): capture the two pilot scenes.
//  - /growth/seo → CrawlerScene inside the ChannelWorkbench preview
//  - /          → DivisionGalaxy (home-divisions block)
// Viewports: 1672x941 (desktop gate), 768, 390. Reports console errors.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('qa/visual-parity/pilot');
mkdirSync(OUT, { recursive: true });

const VIEWS = [
  { name: 'd1672', width: 1672, height: 941 },
  { name: 't768', width: 768, height: 1024 },
  { name: 'm390', width: 390, height: 844 },
];

const TARGETS = [
  { id: 'seo', path: '/growth/seo' },
  { id: 'galaxy', path: '/' },
];

const browser = await chromium.launch();
for (const target of TARGETS) {
  for (const view of VIEWS) {
    const page = await browser.newPage({ viewport: { width: view.width, height: view.height } });
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 200)); });
    page.on('pageerror', (err) => errors.push(`pageerror: ${String(err).slice(0, 200)}`));
    try {
      await page.goto(`http://127.0.0.1:3457${target.path}?splash=off`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(2600);
      const file = `${target.id}-${view.name}.png`;
      await page.screenshot({ path: resolve(OUT, file) });
      console.log(`${file} console-errors=${errors.length}`);
      if (errors.length) console.log(errors.slice(0, 6).join('\n'));
    } catch (err) {
      console.log(`${target.id}-${view.name} FAIL ${String(err).slice(0, 120)}`);
    }
    await page.close();
  }
}

// Full-page evidence for the SEO page (desktop), scene settled mid-walk.
{
  const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
  await page.goto('http://127.0.0.1:3457/growth/seo?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(5200); // let the crawler move a couple of wings
  await page.evaluate(() => {
    const el = document.querySelector('[data-spatial]');
    if (el) el.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: resolve(OUT, 'seo-scene-midwalk.png') });
  console.log('seo-scene-midwalk.png OK');
  await page.close();
}

await browser.close();
