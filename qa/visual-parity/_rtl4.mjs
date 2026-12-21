import { chromium } from '@playwright/test';
const BASE = process.env.BASE_URL;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });

const readDir = () =>
  p.evaluate(() => {
    const f = document.querySelector('iframe[title^="Live preview"]');
    try {
      return f?.contentDocument?.documentElement?.getAttribute('dir') ?? null;
    } catch {
      return 'cross-origin';
    }
  });

await p.goto(`${BASE}/build#workspace`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('iframe[title^="Live preview"]', { timeout: 30000 });
await p.waitForTimeout(1500);

const before = await readDir();

// The control is visible in R3 Studio as `.dev-dir-flip`.
const box = await p.locator('.dev-dir-flip').boundingBox();
const rtlBtn = p.locator('.dev-dir-flip button', { hasText: 'RTL' });
const ltrBtn = p.locator('.dev-dir-flip button', { hasText: 'LTR' });

await rtlBtn.click();
// The previewed page is itself a React app; give hydration a moment to be re-asserted.
const afterRtlSamples = [];
for (let i = 0; i < 12; i++) {
  afterRtlSamples.push(await readDir());
  await p.waitForTimeout(200);
}

await ltrBtn.click();
const afterLtrSamples = [];
for (let i = 0; i < 12; i++) {
  afterLtrSamples.push(await readDir());
  await p.waitForTimeout(200);
}

const pressed = await p.evaluate(() =>
  Array.from(document.querySelectorAll('.dev-dir-flip button')).map((el) => ({
    text: el.textContent.trim(),
    ariaPressed: el.getAttribute('aria-pressed'),
    disabled: el.disabled,
  })),
);

const uniq = (a) => Array.from(new Set(a));
console.log(
  JSON.stringify(
    {
      controlBox: box ? { w: Math.round(box.width), h: Math.round(box.height) } : null,
      dirBefore: before,
      afterClickRTL_samples: afterRtlSamples,
      afterClickRTL_unique: uniq(afterRtlSamples),
      afterClickLTR_samples: afterLtrSamples,
      afterClickLTR_unique: uniq(afterLtrSamples),
      pressed,
      verdict: {
        controlVisible: !!box && box.width > 0 && box.height > 0,
        rtlApplied: uniq(afterRtlSamples).length === 1 && uniq(afterRtlSamples)[0] === 'rtl',
        ltrApplied: uniq(afterLtrSamples).length === 1 && uniq(afterLtrSamples)[0] === 'ltr',
      },
    },
    null,
    1,
  ),
);

await b.close();
