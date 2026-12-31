import { chromium } from "playwright";
const routes = ["/build","/build/agents","/build/agents/studio","/build/agents/workflows","/build/ai","/build/ai/arena","/build/ai/control","/build/ai/models","/build/ai/providers","/build/ai/router","/build/ai/senshial","/build/ai/usage","/build/apps","/build/deployments","/build/docs","/build/engineering","/build/free-ai-universe","/build/market","/build/market/catalog","/build/market/library","/build/market/remix","/build/market/skills","/build/market/studio","/build/pipeline","/build/platform","/build/powershell","/build/providers","/build/services","/build/settings","/build/terminal","/build/agents/3d_art_director","/build/market/templates/3d-artist-portfolio"];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [{ origin: "http://127.0.0.1:3311", localStorage: [{ name: "knoux.sentinel.language", value: "en" }] }] } });
const p = await ctx.newPage();
for (const route of routes) {
  await p.goto("http://127.0.0.1:3311" + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(700);
  const info = await p.evaluate(() => [...document.querySelectorAll("h1")].map((h) => ({ t: (h.innerText || "").trim().slice(0, 28), c: h.className.slice(0, 24) })));
  console.log(route, info.length, JSON.stringify(info));
}
await b.close();
