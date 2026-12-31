// probe — استخراج الحقيقة من البريفيو الحي + الكود المثبّت (قراءة فقط، كل المخرجات خارج المستودع)
import { createRequire } from 'module';
import { execSync } from 'child_process';
import { mkdirSync, writeFileSync } from 'fs';

const require = createRequire('file:///K:/Knoux%20Projects/KNOuX%20Store/Base/package.json');
const { chromium } = require('playwright');

const REPO = 'K:\\Knoux Projects\\KNOuX Store\\Base';
const DESIGN = 'D:\\Temp\\opencode\\knoux-design';
const ASSETS = DESIGN + '\\01_mascot\\_assets';
mkdirSync(ASSETS, { recursive: true });

const git = (args) => execSync(`git -C "${REPO}" ${args}`, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// ---- نصوص مرجعية من الكومِت المثبّت (قراءة فقط) ----
const saved = {};
for (const [k, p] of Object.entries({
  persona: 'src/data/knoux-mascot-persona.ar-EG.json',
  personaTs: 'src/components/mascot/mascot-persona.ts',
  root: 'src/components/mascot/KnouxMascotRoot.tsx',
  state: 'src/components/mascot/mascot-state.ts',
})) {
  try { saved[k] = git(`show 2ce0b366:${p}`); } catch { saved[k] = ''; }
}
writeFileSync(ASSETS + '\\persona-ar-EG.json', saved.persona);
writeFileSync(ASSETS + '\\mascot-persona.ts.txt', saved.personaTs);
writeFileSync(ASSETS + '\\KnouxMascotRoot.tsx.txt', saved.root);
writeFileSync(ASSETS + '\\mascot-state.ts.txt', saved.state);

// ---- إحصاءات persona الحقيقية ----
let personaStats = null;
try {
  const persona = JSON.parse(saved.persona);
  const states = {};
  for (const [k, v] of Object.entries(persona.states ?? {})) {
    states[k] = { count: Array.isArray(v) ? v.length : null, samples: Array.isArray(v) ? v.slice(0, 3) : v };
  }
  personaStats = { version: persona.version, locale: persona.locale, states };
  const rules = {};
  let m; const re = /(minSecondsBetweenBubbles|maxAutoBubblesPerPage|noRepeatLast|idleAfterSeconds)\s*:\s*(\d+)/g;
  while ((m = re.exec(saved.personaTs))) rules[m[1]] = Number(m[2]);
  const noJokes = saved.personaTs.match(/noJokesIn\s*:\s*\[([^\]]*)\]/)?.[1] ?? '';
  rules.noJokesIn = noJokes.replace(/['"\s]/g, '').split(',').filter(Boolean);
  rules.userCanMute = /userCanMute\s*:\s*true/.test(saved.personaTs);
  personaStats.rules = rules;
  writeFileSync(ASSETS + '\\persona-stats.json', JSON.stringify(personaStats, null, 2));
} catch (e) { console.error('persona parse fail', String(e).slice(0, 200)); }

const poseBlock = saved.state.match(/export type Pose =[\s\S]*?;/)?.[0] ?? '';
const poses = [...poseBlock.matchAll(/'([a-z][a-z-]*)'/g)].map((x) => x[1]);

// ---- tokens محسوبة من البريفيو الحي ----
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.addInitScript(() => {
  try {
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux.sentinel.language', 'ar');
    localStorage.setItem('site-language', 'ar');
  } catch {}
});

const TOKEN_NAMES = ['--bg-0','--bg-1','--bg-2','--brand','--gold','--violet-soft','--text-1','--text-2','--text-3','--text-4','--knoux-1-50','--knoux-1-200','--knoux-1-300','--knoux-1-400','--font-arabic','--font-grotesk','--font-alexandria','--mono','--r3-header','--r3-footer','--r3-sidebar','--r3-rail','--r3-gap','--r3-pad'];
const probe = () => page.evaluate((names) => {
  const out = {};
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:0;top:0;opacity:0;pointer-events:none';
  document.documentElement.appendChild(el);
  for (const n of names) out[n] = getComputedStyle(el).getPropertyValue(n).trim() || null;
  out._bodyColor = getComputedStyle(document.body).color;
  out._bodyBg = getComputedStyle(document.body).backgroundColor;
  out._bodyFont = getComputedStyle(document.body).fontFamily;
  el.remove();
  return out;
}, TOKEN_NAMES);

let mascotInfo = { found: false };
try {
  await page.goto('http://127.0.0.1:3311/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1500);
  var tokensPublic = await probe();

  for (const sel of ['[data-knoux-sentinel]', '.ks-trigger', '[data-sentinel-launcher]']) {
    const loc = page.locator(sel).first();
    try {
      if (!(await loc.count())) continue;
      const box = await loc.boundingBox();
      if (!box || box.width < 20 || box.height < 20) continue;
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      await loc.screenshot({ path: ASSETS + '\\mascot-real.png' });
      mascotInfo = { found: true, selector: sel, box };
      break;
    } catch {}
  }
  const vp = page.viewportSize();
  try { await page.screenshot({ path: ASSETS + '\\corner-left.png', clip: { x: 0, y: vp.height - 520, width: 420, height: 520 } }); } catch {}
  try { await page.screenshot({ path: ASSETS + '\\corner-right.png', clip: { x: vp.width - 420, y: vp.height - 520, width: 420, height: 520 } }); } catch {}
} catch (e) { console.error('public probe fail', String(e).slice(0, 300)); var tokensPublic = null; }

let tokensBuild = null;
try {
  await page.goto('http://127.0.0.1:3311/build', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  tokensBuild = await probe();
} catch (e) { console.error('build probe fail', String(e).slice(0, 300)); }

await browser.close();

const merged = {};
for (const src of [tokensBuild, tokensPublic]) for (const [k, v] of Object.entries(src ?? {})) if (v != null && v !== '') merged[k] = merged[k] ?? v;
for (const [k, v] of Object.entries(tokensBuild ?? {})) if (k.startsWith('--r3') && v) merged[k] = v;
writeFileSync(DESIGN + '\\tools\\tokens.json', JSON.stringify(merged, null, 2));

const cssVars = Object.entries(merged).filter(([k]) => k.startsWith('--') && !k.startsWith('--font') && k !== '--mono' && !k.startsWith('--r3')).map(([k, v]) => `  ${k}: ${v};`).join('\n');
writeFileSync(DESIGN + '\\tools\\tokens.css', `/* resolved from live preview 127.0.0.1:3311 — 2026-12-31 (probe.mjs) */\n:root {\n${cssVars}\n}\n`);

console.log(JSON.stringify({
  mascotInfo, poses,
  personaVersion: personaStats?.version, personaLocale: personaStats?.locale,
  personaStateCounts: personaStats ? Object.fromEntries(Object.entries(personaStats.states).map(([k, v]) => [k, v.count])) : null,
  personaRules: personaStats?.rules ?? null,
  textTokens: Object.fromEntries(['--text-1','--text-2','--text-3','--text-4','--bg-0','--bg-1','--bg-2','--brand','--gold','--violet-soft'].map((k) => [k, merged[k]])),
  bodyColor: merged._bodyColor, bodyBg: merged._bodyBg, bodyFont: merged._bodyFont,
  r3: Object.fromEntries(Object.entries(merged).filter(([k]) => k.startsWith('--r3'))),
}, null, 1));
