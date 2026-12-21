import { chromium } from '@playwright/test';
const BASE = process.env.BASE_URL;
const VP = (process.env.VP ?? '1672x941,1440x900,1366x768,1280x800,1024x768,768x1024,390x844,360x800')
  .split(',').map((s) => s.split('x').map(Number));
const browser = await chromium.launch();
for (const [w, h] of VP) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-primary-cta]', { state: 'visible' });
  await page.waitForTimeout(500);
  const out = await page.evaluate(() => {
    const d = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.dataset.region ? '[' + el.dataset.region + ']' : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.') : ''}`;
    const vis = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 1 && b.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) >= 0.05; };
    const root = document.querySelector("[data-region=\"project-hub\"]");
    if (!root) return { overflow: ['no .dash'], textOverlaps: [] };
    const overflow = [];
    // panels: any child whose bottom leaves the panel's padding box
    for (const panel of root.querySelectorAll('[data-region], section[class*="panel"]')) {
      if (!vis(panel)) continue;
      const pb = panel.getBoundingClientRect();
      const s = getComputedStyle(panel);
      const limit = pb.bottom - parseFloat(s.paddingBottom) - parseFloat(s.borderBottomWidth || 0);
      for (const c of panel.children) {
        if (!vis(c)) continue;
        const cb = c.getBoundingClientRect();
        if (cb.bottom > limit + 1.5) overflow.push(`${d(panel)} -> ${d(c)} bottom ${Math.round(cb.bottom)} vs limit ${Math.round(limit)} (+${Math.round(cb.bottom - limit)}px)`);
      }
    }
    // leaf text elements pairwise overlap inside .dash
    const leaves = Array.from(root.querySelectorAll('*')).filter((el) => vis(el) && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) && !el.closest('.visually-hidden'));
    const textOverlaps = [];
    for (let i = 0; i < leaves.length; i++) {
      const a = leaves[i].getBoundingClientRect();
      for (let j = i + 1; j < leaves.length; j++) {
        const b = leaves[j].getBoundingClientRect();
        if (leaves[i].contains(leaves[j]) || leaves[j].contains(leaves[i])) continue;
        const iw = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const ih = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (iw > 4 && ih > 4) textOverlaps.push(`${d(leaves[i])} "${(leaves[i].textContent || '').trim().slice(0, 18)}" ↔ ${d(leaves[j])} "${(leaves[j].textContent || '').trim().slice(0, 18)}" area ${Math.round(iw * ih)}`);
      }
    }
    return { overflow, textOverlaps: textOverlaps.slice(0, 14) };
  });
  console.log(`\n== ${w}x${h}  overflow=${out.overflow.length} textOverlaps=${out.textOverlaps.length}`);
  out.overflow.slice(0, 8).forEach((l) => console.log('   OVF', l));
  out.textOverlaps.forEach((l) => console.log('   TXT', l));
  await page.close();
}
await browser.close();
