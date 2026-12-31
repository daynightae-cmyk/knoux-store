import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const slug of ["google-ads", "meta-ads", "social", "content", "seo"]) {
  await p.goto(`http://127.0.0.1:3457/growth/${slug}?splash=off`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.waitForTimeout(900);
  const active = await p.locator("#channel-workbench-title").locator("xpath=..").locator("button[aria-pressed='true'] strong").first().textContent().catch(() => "?");
  console.log(slug, "=>", active);
}
await b.close();
