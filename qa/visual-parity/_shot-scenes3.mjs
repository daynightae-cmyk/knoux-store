import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 140)); });
await p.goto("http://127.0.0.1:3457/growth/content?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(1800);
const scene = p.locator("#channel-module-preview");
await scene.scrollIntoViewIfNeeded();
await p.waitForTimeout(2000);
await p.screenshot({ path: "qa/visual-parity/pilot/scene-content.png" });
// open one leaf and capture the flip
await scene.getByRole("button", { name: /Publication and repurposing plan/ }).click();
await p.waitForTimeout(600);
await p.screenshot({ path: "qa/visual-parity/pilot/scene-content-leaf.png" });
console.log("errors", errors.length, errors.slice(0, 4).join(" || "));
await b.close();
