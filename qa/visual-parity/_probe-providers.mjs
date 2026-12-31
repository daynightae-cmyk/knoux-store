import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 120)); });
await p.goto("http://127.0.0.1:3457/build/providers?splash=off", { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(3000);
const info = await p.evaluate(() => ({
  h1: document.querySelector("h1")?.textContent,
  view: document.querySelector("[data-provider-view]")?.getAttribute("data-provider-view"),
  code: document.querySelector("body").innerText.includes("سجّل الدخول") || document.body.innerText.includes("تسجيل الدخول"),
  title: document.title,
}));
console.log(JSON.stringify(info), "errors:", errors.length);
await b.close();
