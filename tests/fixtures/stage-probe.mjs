import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(5000);
console.log(JSON.stringify(await page.evaluate(() => {
  const stage = document.querySelector('[data-engineering-workspace] .bo-preview__stage');
  const box = stage?.parentElement;
  const scaled = stage?.querySelector('.bo-preview__scaled');
  const s = stage ? getComputedStyle(stage) : null;
  const b = box ? getComputedStyle(box) : null;
  const sc = scaled ? getComputedStyle(scaled) : null;
  const iframe = stage?.querySelector('iframe');
  const i = iframe ? getComputedStyle(iframe) : null;
  return {
    stage: { h: s?.height, minH: s?.minHeight, flex: s?.flex, alignSelf: s?.alignSelf, pad: s?.padding, boxSizing: s?.boxSizing, cls: stage?.className },
    box: { h: b?.height, display: b?.display, align: b?.alignItems, dir: b?.flexDirection, cls: box?.className },
    scaled: scaled ? { w: sc?.width, h: sc?.height, transform: sc?.transform, cls: scaled.className } : null,
    iframe: iframe ? { w: i?.width, h: i?.height, transform: i?.transform } : null,
    children: box ? [...box.children].map((c) => ({ cls: c.className, h: Math.round(c.getBoundingClientRect().height) })) : [],
  };
}), null, 1));
await browser.close();
