import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
await p.goto("http://127.0.0.1:3457/products?splash=off", { waitUntil: "domcontentloaded", timeout: 90000 });
await p.waitForTimeout(2500);
await p.evaluate(() => { document.querySelector("#register").scrollIntoView({ block: "start" }); });
await p.waitForTimeout(1800);
const state = await p.evaluate(() => {
  const canvases = [...document.querySelectorAll("#knoux-software-universe *")].filter((el) => {
    const cs = getComputedStyle(el);
    return cs.position === "fixed" || cs.position === "sticky";
  }).map((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { cls: el.className.toString().slice(0, 40), pos: cs.position, top: cs.top, h: Math.round(r.height), vis: cs.visibility, op: cs.opacity, z: cs.zIndex };
  });
  return { scrollY: Math.round(scrollY), canvases };
});
console.log(JSON.stringify(state, null, 1));
await b.close();
