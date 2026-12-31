import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:3311';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
  sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project');
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 160)));

async function describe(label) {
  const info = await page.evaluate(() => {
    const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const txt = (el) => (el?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    const frames = [...document.querySelectorAll('iframe')].map((f) => ({ title: f.title, w: f.getAttribute('width'), h: f.getAttribute('height'), dw: f.dataset.deviceWidth, dh: f.dataset.deviceHeight }));
    const modes = document.querySelector('.dev-preview-modes');
    const inspectBtns = [...document.querySelectorAll('button')].filter((b) => /inspect/i.test(b.textContent || '') || /inspect/i.test(b.getAttribute('aria-label') || '')).map((b) => ({ text: txt(b), vis: vis(b), pressed: b.getAttribute('aria-pressed'), disabled: b.disabled }));
    const sections = [...document.querySelectorAll('.bo-pane section, section')].filter((s) => s.closest('.bo-pane')).map((s) => ({ label: s.getAttribute('aria-label') || txt(s.querySelector('h2,h3,strong')), vis: vis(s) }));
    const details = [...document.querySelectorAll('details')].map((d) => ({ sum: txt(d.querySelector('summary')), open: d.open, vis: vis(d) }));
    const readBtns = [...document.querySelectorAll('button')].filter((b) => /READ SEMANTIC DOM|EXPORT EVIDENCE|CAPTURE SCREENSHOT/i.test(b.textContent || '')).map((b) => ({ text: txt(b), vis: vis(b), disabled: b.disabled }));
    return { url: location.pathname + location.search, h1: [...document.querySelectorAll('h1')].map(txt), frames, modes: { count: document.querySelectorAll('.dev-preview-modes').length, vis: vis(modes), text: txt(modes) }, inspectBtns, sections: sections.filter((s) => s.vis || s.label), details, readBtns, selects: [...document.querySelectorAll('select')].map((s) => ({ label: s.getAttribute('aria-label'), value: s.value, vis: vis(s) })) };
  });
  console.log('=====', label, JSON.stringify(info, null, 1).slice(0, 4500));
}

await page.goto(`${BASE}/build/engineering`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(6000);
await describe('engineering');

const modes = page.locator('.dev-preview-modes').first();
if (await modes.count()) {
  for (const name of ['CONSOLE', 'ACCESSIBILITY', 'EVIDENCE', 'RESPONSIVE LAB']) {
    const b = modes.getByRole('button', { name, exact: true });
    if (await b.count()) {
      try { await b.first().click({ timeout: 5000 }); } catch (e) { console.log('click fail', name, String(e).slice(0, 120)); }
      await page.waitForTimeout(600);
      const state = await page.evaluate((n) => [...document.querySelectorAll('button')].filter((x) => x.textContent?.trim() === n).map((x) => ({ pressed: x.getAttribute('aria-pressed'), vis: x.getBoundingClientRect().width > 0 })), name);
      console.log('mode', name, JSON.stringify(state));
      const extra = await page.evaluate(() => ({
        semantic: document.querySelectorAll('.dev-semantic-row').length,
        console: document.querySelectorAll('.dev-console-line').length,
        evidenceBtn: [...document.querySelectorAll('button')].filter((b) => /EXPORT EVIDENCE|CAPTURE SCREENSHOT|READ SEMANTIC/.test(b.textContent || '')).map((b) => ({ t: b.textContent.trim().slice(0, 30), d: b.disabled, vis: b.getBoundingClientRect().width > 0 })),
        sweep: document.querySelectorAll('.dev-responsive-sweep iframe').length,
        halo: document.querySelector('.dev-preview-halo')?.textContent?.slice(0, 200),
      }));
      console.log('extra', name, JSON.stringify(extra));
    } else console.log('no mode button', name);
  }
}

// trigger console error + resource failure in the frame
try {
  const frame = page.locator('iframe[title^="Live preview"]').first();
  const handle = await frame.elementHandle();
  const cf = await handle.contentFrame();
  if (cf) {
    await cf.evaluate(() => { console.error('Probe observation token=SECRET'); const img = new Image(); img.src = '/not-a-real-preview-image.png?token=SECRET'; document.body.append(img); });
    await page.waitForTimeout(1500);
    const obs = await page.evaluate(() => [...document.querySelectorAll('.dev-console-line')].map((x) => x.textContent?.slice(0, 120)));
    console.log('console lines', JSON.stringify(obs));
  } else console.log('no content frame');
} catch (e) { console.log('frame probe failed', String(e).slice(0, 200)); }

await page.screenshot({ path: 'qa/visual-parity/_probe-engineering.png' });

// Now R3 /build preview
await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const prev = page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' });
try { await prev.click({ timeout: 8000 }); } catch (e) { console.log('PREVIEW click fail', String(e).slice(0, 200)); }
await page.waitForTimeout(4000);
await describe('build preview');
await page.screenshot({ path: 'qa/visual-parity/_probe-buildpreview.png' });

await browser.close();
