import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
await p.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "domcontentloaded", timeout: 90000 });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(2500);
for (const [name, y] of [["ksu-1", 2100], ["ksu-2", 2900], ["ksu-3", 4200], ["reg-1", 6500], ["fam", 11200], ["ledger", 12700]]) {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `qa/visual-parity/pilot/prod-${name}.png` });
  console.log(name, "done");
}
await b.close();
