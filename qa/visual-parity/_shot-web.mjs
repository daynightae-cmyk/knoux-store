import { chromium } from "playwright";
const b = await chromium.launch();
const errors = [];
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
p.on("pageerror", (e) => errors.push(String(e).slice(0, 150)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 150)); });
await p.goto("http://127.0.0.1:3457/web?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(2000);
const scene = p.locator("#types");
await scene.scrollIntoViewIfNeeded();
await p.waitForTimeout(2200);
await p.screenshot({ path: "qa/visual-parity/pilot/web-exploded.png" });
// switch to E-Commerce and open a layer view
await scene.getByRole("button", { name: /WEB-02/ }).click();
await p.waitForTimeout(900);
await p.screenshot({ path: "qa/visual-parity/pilot/web-exploded-store.png" });
console.log("errors", errors.length, errors.slice(0, 4).join(" || "));
await b.close();
