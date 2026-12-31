import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://127.0.0.1:3457/build/engineering?splash=off", { waitUntil: "domcontentloaded", timeout: 90000 }).catch((e) => console.log("goto err", e.message.slice(0, 80)));
await p.waitForTimeout(2500);
const info = await p.evaluate(() => {
  const nav = document.querySelector(".r3-sidebar__nav");
  if (!nav) return { nav: false, bodyStart: document.body.innerText.slice(0, 120) };
  const groups = [...nav.querySelectorAll("details")].map((d) => ({ open: d.open, links: d.querySelectorAll("a.r3-nav-link").length, label: d.querySelector("summary")?.textContent?.trim().slice(0, 28) }));
  return { nav: true, groups, totalLinks: nav.querySelectorAll("a.r3-nav-link").length };
});
console.log(JSON.stringify(info));
await b.close();
