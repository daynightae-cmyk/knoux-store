import { chromium } from "playwright";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [{ origin: "http://127.0.0.1:3311", localStorage: [{ name: "knoux.sentinel.language", value: "en" }] }] } });
const p = await ctx.newPage();
for (const route of ["/", "/products", "/build", "/build/agents", "/build/providers", "/build/engineering"]) {
  await p.goto("http://127.0.0.1:3311" + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(2000);
  const info = await p.evaluate(() => {
    const visible = (el) => { const rect = el.getBoundingClientRect(); const s = getComputedStyle(el); return rect.width > 0 && rect.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    return {
      lang: document.documentElement.lang, dir: document.documentElement.dir,
      h1: [...document.querySelectorAll("h1")].map((h) => (h.innerText || "").trim().slice(0, 30)),
      navVisible: [...document.querySelectorAll("nav")].some(visible),
      toggles: [...document.querySelectorAll(".mobile-toggle, [aria-controls][aria-expanded]")].filter(visible).map((e) => (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      wings: document.querySelectorAll(".architecture-map__detail").length,
    };
  });
  console.log(route, JSON.stringify(info));
}
await b.close();
