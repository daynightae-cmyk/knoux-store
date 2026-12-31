import { chromium } from "playwright";
const b = await chromium.launch();
const errors = [];
for (const slug of ["google-ads", "meta-ads", "social", "seo"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => errors.push(slug + ":" + String(e).slice(0, 120)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(slug + ":" + m.text().slice(0, 120)); });
  await p.goto(`http://127.0.0.1:3457/growth/${slug}?splash=off`, { waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `qa/visual-parity/pilot/brands-${slug}.png` });
  await p.close();
}
console.log("errors", errors.length, errors.slice(0, 4).join(" || "));
await b.close();
