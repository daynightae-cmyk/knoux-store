import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
await p.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(2500);
const reg = p.locator("#register");
await reg.scrollIntoViewIfNeeded();
await p.waitForTimeout(1500);
// ledger drawer
await reg.locator("button[aria-controls='ledger-drawer']").click();
await p.waitForTimeout(1000);
await p.mouse.wheel(0, 620);
await p.waitForTimeout(900);
await p.screenshot({ path: "qa/visual-parity/pilot/coins-drawer.png" });
// family filter: Engineering Tooling
await reg.getByRole("button", { name: /Engineering/i }).first().click();
await p.waitForTimeout(1000);
await reg.scrollIntoViewIfNeeded();
await p.waitForTimeout(600);
await p.screenshot({ path: "qa/visual-parity/pilot/coins-filter.png" });
console.log("errors", errors.length, errors.slice(0, 4).join(" || "));
await b.close();
