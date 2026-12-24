import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 800, height: 480 } });
await p.setContent(`
<style>body{margin:0;overflow:hidden} .stage{position:relative;width:100vw;height:100vh;isolation:isolate;display:grid;grid-template-rows:auto minmax(0,1fr);gap:10px;padding:20px;box-sizing:border-box}
.atmo{position:absolute;inset:0;z-index:-1;pointer-events:none;contain:paint;background:#102}
.kid{position:absolute;inset:-12%;background:radial-gradient(circle at 30% 30%, red, transparent 60%)}
.limb{position:absolute;left:-14%;right:-14%;bottom:-34%;height:56%;border-radius:50% 50% 0 0/18% 18% 0 0;background:#234}
.title{position:relative;z-index:2;height:80px;background:#0a0a2a}
.hud{position:relative;z-index:2;background:#0a2a0a;min-height:0}
</style>
<div class='stage'><div class='atmo' id='atmo'><div class='kid'></div><div class='limb'></div></div><div class='title'>t</div><div class='hud'>h</div></div>`);
const r = await p.evaluate(() => {
  const e = document.getElementById('atmo');
  const s = getComputedStyle(e);
  return { sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth, ov: s.overflow, contain: s.contain,
    doc: { sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, ih: innerHeight, iw: innerWidth } };
});
console.log(JSON.stringify(r));
await b.close();
