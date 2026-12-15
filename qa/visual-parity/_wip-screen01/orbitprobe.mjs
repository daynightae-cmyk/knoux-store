import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3500);

const report = await page.evaluate(() => {
  const rect = (el) => { const r = el.getBoundingClientRect(); return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
  const stage = document.querySelector('[class*="__orbitStage"]');
  const core = document.querySelector('[class*="__core"]');
  const stageRect = rect(stage);
  const coreRect = rect(core);
  const stations = [...document.querySelectorAll('[data-station]')].map((el) => {
    const r = rect(el);
    const dx = r.cx - coreRect.cx;
    const dy = r.cy - coreRect.cy;
    return {
      label: el.getAttribute('data-station'),
      cx: r.cx, cy: r.cy, w: r.w, h: r.h,
      dxFromCore: dx, dyFromCore: dy,
      distFromCore: Math.round(Math.hypot(dx, dy)),
      // distance from core centre to the nearest edge of this card
      nearestEdge: Math.round(Math.max(0, Math.max(Math.abs(dx) - r.w / 2, Math.abs(dy) - r.h / 2))),
      insideStage: r.left >= stageRect.left && r.right <= stageRect.right && r.top >= stageRect.top && r.bottom <= stageRect.bottom,
    };
  });
  return { stage: stageRect, core: coreRect, coreRadius: Math.round(Math.max(coreRect.w, coreRect.h) / 2), stations };
});

console.log(`stage  ${report.stage.w}x${report.stage.h} at ${report.stage.left},${report.stage.top}`);
console.log(`core   ${report.core.w}x${report.core.h} centre ${report.core.cx},${report.core.cy}  radius ${report.coreRadius}`);
for (const s of report.stations) {
  console.log(`  ${s.label.padEnd(20)} centre ${String(s.cx).padStart(5)},${String(s.cy).padStart(4)}  size ${s.w}x${s.h}  d=${String(s.distFromCore).padStart(4)}  edgeGap=${String(s.nearestEdge).padStart(4)}  insideStage=${s.insideStage}`);
}
await context.close();
await browser.close();
