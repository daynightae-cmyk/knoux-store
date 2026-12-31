// Capture real first-viewport shots of the eight wings for the home galaxy.
// Output: public/knoux-wings/<id>.webp (1280x800)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const WINGS = [
  { id: 'software', path: '/products' },
  { id: 'wordpress', path: '/wordpress' },
  { id: 'web', path: '/web' },
  { id: 'growth', path: '/growth' },
  { id: 'creative', path: '/creative' },
  { id: 'solutions', path: '/solutions' },
  { id: 'labs', path: '/labs' },
  { id: 'institution', path: '/about' },
];

const out = resolve('public/knoux-wings');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const wing of WINGS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await page.goto(`http://127.0.0.1:3457${wing.path}?splash=off`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3000);
    // let the sky settle into a frame
    await page.screenshot({ path: resolve(out, `${wing.id}.webp`), type: 'webp', quality: 78 });
    console.log(`${wing.id} OK`);
  } catch (err) {
    console.log(`${wing.id} FAIL ${String(err).slice(0, 120)}`);
  }
  await page.close();
}
await browser.close();
