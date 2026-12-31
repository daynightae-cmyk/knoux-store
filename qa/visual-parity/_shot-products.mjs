import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
await p.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "domcontentloaded", timeout: 90000 });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(2500);
await p.screenshot({ path: "qa/visual-parity/pilot/products-before-1.png" });
const info = await p.evaluate(() => {
  const out = [];
  for (const sel of [".ksu", ".ksu-h-title", ".ksu-rail", ".constellation", "#register", "#ledger"]) {
    const el = document.querySelector(sel);
    if (!el) { out.push(sel + " MISSING"); continue; }
    const r = el.getBoundingClientRect();
    out.push(sel + " top=" + Math.round(r.top + window.scrollY) + " h=" + Math.round(r.height) + " w=" + Math.round(r.width));
  }
  return out.join("\n");
});
console.log(info);
await b.close();
