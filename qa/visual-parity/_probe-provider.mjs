import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage();
await p.goto("http://127.0.0.1:3457/build/providers?splash=off", { waitUntil: "domcontentloaded", timeout: 90000 });
await p.waitForTimeout(2500);
const info = await p.evaluate(() => {
  const stage = document.querySelector("[data-provider-view]");
  const conn = document.querySelector("[data-provider-connection]");
  return { view: stage?.getAttribute("data-provider-view"), conn: conn?.textContent, bodyHasSignIn: document.body.innerText.includes("Sign in") || document.body.innerText.includes("تسجيل") };
});
console.log(JSON.stringify(info));
await b.close();
