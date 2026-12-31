import { chromium } from "playwright";
const b = await chromium.launch();
const errors = [];
const channels = ["google-ads", "meta-ads", "social", "content"];
for (const slug of channels) {
  const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
  p.on("pageerror", (e) => errors.push(slug + ":" + String(e).slice(0, 140)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(slug + ":" + m.text().slice(0, 140)); });
  await p.goto(`http://127.0.0.1:3457/growth/${slug}?splash=off`, { waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(1800);
  const scene = p.locator("#channel-module-preview");
  await scene.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `qa/visual-parity/pilot/scene-${slug}.png` });
  await p.close();
}
console.log("errors", errors.length, errors.slice(0, 6).join(" || "));
await b.close();
