import { chromium } from "playwright";
const b = await chromium.launch();
const errors = [];

const m = await b.newPage({ viewport: { width: 390, height: 844 } });
m.on("pageerror", (e) => errors.push("M:" + String(e).slice(0, 160)));
m.on("console", (x) => { if (x.type() === "error") errors.push("M:" + x.text().slice(0, 160)); });
await m.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await m.waitForTimeout(2200);
const mreg = m.locator("#register");
await mreg.scrollIntoViewIfNeeded();
await m.waitForTimeout(1200);
await m.screenshot({ path: "qa/visual-parity/pilot/coins-mobile.png" });
await mreg.getByRole("button", { name: /SW-02/ }).click();
await m.waitForTimeout(800);
await mreg.scrollIntoViewIfNeeded();
await m.mouse.wheel(0, 300);
await m.waitForTimeout(600);
await m.screenshot({ path: "qa/visual-parity/pilot/coins-mobile-open.png" });
await m.close();

const r = await b.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: "reduce" });
r.on("pageerror", (e) => errors.push("R:" + String(e).slice(0, 160)));
r.on("console", (x) => { if (x.type() === "error") errors.push("R:" + x.text().slice(0, 160)); });
await r.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await r.waitForTimeout(2200);
const rreg = r.locator("#register");
await rreg.scrollIntoViewIfNeeded();
await r.waitForTimeout(1000);
await r.screenshot({ path: "qa/visual-parity/pilot/coins-reduced.png" });
await rreg.getByRole("button", { name: /SW-01/ }).click();
await r.waitForTimeout(500);
await r.screenshot({ path: "qa/visual-parity/pilot/coins-reduced-open.png" });
await r.close();

console.log("errors", errors.length, errors.slice(0, 5).join(" || "));
await b.close();
