// render-mascot — يرندر KnouxMascot الحقيقي من كود main إلى PNG لكل pose (SSR بدون أي تعديل على الكود).
// usage: node docs/design/phase-1/tools/render-mascot.mjs   (من جذر Base)
import { createRequire } from 'module';
import { execSync } from 'child_process';
import { mkdirSync, writeFileSync, copyFileSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';

const require = createRequire('file:///K:/Knoux%20Projects/KNOuX%20Store/Base/package.json');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Module = require('module');
const { chromium } = require('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.resolve(HERE, '..', '01_mascot', '_assets');
const POSES_DIR = path.join(ASSETS, 'poses');
const POSES_T_DIR = path.join(ASSETS, 'poses-transparent');
const SRC_DIR = path.join(ASSETS, '_render-src');
mkdirSync(POSES_DIR, { recursive: true });
mkdirSync(POSES_T_DIR, { recursive: true });
mkdirSync(SRC_DIR, { recursive: true });

const REPO = 'K:\\Knoux Projects\\KNOuX Store\\Base';
const git = (args) => execSync(`git -C "${REPO}" ${args}`, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// 1) مصدر حقيقي من main (الشكل + الـCSS)
let src = git('show HEAD:src/components/mascot/KnouxMascot.tsx');
const stateSrc = git('show HEAD:src/components/mascot/mascot-state.ts');
const cssSrc = git('show HEAD:src/components/mascot/mascot.module.css');
writeFileSync(path.join(SRC_DIR, 'KnouxMascot.tsx.txt'), src, 'utf8');
writeFileSync(path.join(SRC_DIR, 'mascot-state.ts.txt'), stateSrc, 'utf8');
writeFileSync(path.join(SRC_DIR, 'mascot.module.css'), cssSrc, 'utf8');

// 2) استبدال استيراد CSS module بـ Proxy يعيد اسم الكلاس نفسه (نفس أسماء ملف الـCSS الحقيقي)
src = src.replace(/import\s+styles\s+from\s+['"]\.\/mascot\.module\.css['"];?/, "const styles = new Proxy({}, { get: (_, k) => String(k) });");

// 3) transpile TSX → CJS
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  fileName: 'KnouxMascot.tsx',
}).outputText;
const m = new Module(path.join(REPO, 'kx-mascot-render.js'));
m.filename = path.join(REPO, 'kx-mascot-render.js');
m.paths = Module._nodeModulePaths(REPO);
m._compile(js, m.filename);
const KnouxMascot = m.exports.KnouxMascot;
if (typeof KnouxMascot !== 'function') throw new Error('KnouxMascot export not found: ' + Object.keys(m.exports).join(','));

// 4) poses من الكود الحقيقي
const poseBlock = stateSrc.match(/export type Pose =[\s\S]*?;/)?.[0] ?? '';
const poses = [...poseBlock.matchAll(/'([a-z][a-z-]*)'/g)].map((x) => x[1]);
if (!poses.length) throw new Error('no poses parsed');

const jobs = [];
for (const pose of poses) {
  jobs.push({ name: pose, pose, anger: pose === 'error' ? 3 : 0 });
  if (pose === 'error') for (const a of [0, 1, 2]) jobs.push({ name: `error-anger${a}`, pose, anger: a });
}

// tokens حقيقية من globals.css (مقروءة أعلاه) + الـCSS الحقيقي للتميمة
const TOKENS = `:root{
  --knoux-1: rgb(8 6 17); --knoux-2: rgb(13 10 27); --knoux-3: rgb(16 12 35);
  --knoux-4: rgb(32 20 56); --knoux-5: rgb(25 14 44); --knoux-6: rgb(40 27 73);
  --knoux-7: rgb(138 92 243); --knoux-8: rgb(206 179 250); --knoux-9: rgb(229 166 59);
  --text-1: rgb(245 244 247); --text-2: rgb(214 213 221); --text-3: rgb(182 180 194); --text-4: rgb(144 141 161);
  --gold: var(--knoux-9); --brand: var(--knoux-7); --err: rgb(248 113 113); --ok: var(--knoux-8); --warn: var(--gold);
}`;

const pageHtml = (svg) => `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet">
<style>
${TOKENS}
*{animation:none !important}
html,body{margin:0;padding:0;background:#080611;width:600px;height:760px;display:grid;place-items:center;overflow:hidden}
body{font-family:'IBM Plex Sans Arabic',sans-serif}
${cssSrc}
svg{display:block;max-width:600px;max-height:760px}
</style></head><body>${svg}</body></html>`;

const browser = await chromium.launch();
const out = [];
for (const j of jobs) {
  const svg = renderToStaticMarkup(React.createElement(KnouxMascot, { pose: j.pose, anger: j.anger, size: 600 }));
  const htmlPath = path.join(SRC_DIR, `${j.name}.html`);
  writeFileSync(htmlPath, pageHtml(svg), 'utf8');
  const page = await browser.newPage({ viewport: { width: 600, height: 760 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(150);
  const png = path.join(POSES_DIR, `${j.name}.png`);
  await page.screenshot({ path: png });
  // نسخة شفافة الخلفية — للاستخدام فوق المشاهد/اللوحات (dock etc.)
  await page.evaluate(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
  });
  await page.screenshot({ path: path.join(POSES_T_DIR, `${j.name}.png`), omitBackground: true });
  await page.close();
  out.push({ pose: j.pose, anger: j.anger, file: `_assets/poses/${j.name}.png`, transparent: `_assets/poses-transparent/${j.name}.png`, svgLen: svg.length });
}
await browser.close();

copyFileSync(path.join(POSES_DIR, 'idle.png'), path.join(ASSETS, 'mascot-idle.png'));

writeFileSync(path.join(ASSETS, 'poses-manifest.json'), JSON.stringify({ source: 'git show HEAD:src/components/mascot/KnouxMascot.tsx + mascot.module.css', generated: new Date().toISOString(), poses: out }, null, 2), 'utf8');
console.log(JSON.stringify({ poses, rendered: out.length, files: out.map((o) => o.file) }, null, 1));
