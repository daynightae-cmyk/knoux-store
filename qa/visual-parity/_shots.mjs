import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const routes = process.argv.slice(2);
const outDir = 'qa/visual-parity/r3-dest-shots';
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
});
for (const route of routes) {
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3337/' + route.replace(/^\/+/, ''), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2200);
  const name = route.replace(/^\/?build\/?/, '').replace(/\//g, '_') || 'hub';
  await page.screenshot({ path: `${outDir}/${name}.png` });
  const metrics = await page.evaluate(() => {
    const hud = document.querySelector('.knoux-stage__hud');
    const stage = document.querySelector('.knoux-stage');
    const main = document.querySelector('.r3-main');
    return {
      stage: stage ? { h: stage.clientHeight, sh: stage.scrollHeight, w: stage.clientWidth } : null,
      hud: hud ? { h: hud.clientHeight, sh: hud.scrollHeight, w: hud.clientWidth } : null,
      main: main ? { h: main.clientHeight, sh: main.scrollHeight } : null,
    };
  });
  console.log(name, JSON.stringify(metrics));
  await page.close();
}
await browser.close();
