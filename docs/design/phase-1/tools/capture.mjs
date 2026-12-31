// Board capture — خارج المستودع تمامًا. يستخدم playwright من node_modules الخاص بـ Base (قراءة فقط).
// usage: node capture.mjs '<jobs-json>'  — jobs: [{html, out, w, h}]
import { createRequire } from 'module';
import { pathToFileURL } from 'url';

const require = createRequire('file:///K:/Knoux%20Projects/KNOuX%20Store/Base/package.json');
const { chromium } = require('playwright');

const jobs = JSON.parse(process.argv[2] ?? '[]');
if (!jobs.length) { console.error('no jobs'); process.exit(1); }

const browser = await chromium.launch();
let fail = 0;
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
  try {
    await page.goto(pathToFileURL(j.html).href, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(j.wait ?? 150);
    await page.screenshot({ path: j.out });
    console.log('OK', j.out, `${j.w}x${j.h}`);
  } catch (e) {
    fail++;
    console.error('FAIL', j.html, String(e).slice(0, 300));
  }
  await page.close();
}
await browser.close();
process.exit(fail ? 2 : 0);
