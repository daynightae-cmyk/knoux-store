import { chromium } from '@playwright/test';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
await page.locator('.engineering-dossier').first().waitFor();

const probe = await page.evaluate(() => {
  const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
  const counts = {};
  for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
  const duplicates = Object.entries(counts).filter(([, n]) => n > 1);
  const anchor = document.querySelector('a[href="#engineering-dossiers"]');
  return {
    duplicates,
    anchorTarget: anchor ? anchor.getAttribute('href') : null,
    sectionId: document.querySelector('section#engineering-dossiers') ? 'present' : 'absent',
    divId: document.querySelector('div#engineering-dossiers') ? 'present' : 'absent',
    scrollTo: (() => {
      const el = document.querySelector('#engineering-dossiers');
      if (!el) return null;
      return { tag: el.tagName, y: Math.round(el.getBoundingClientRect().top + scrollY) };
    })(),
  };
});

console.log(JSON.stringify(probe, null, 2));
await browser.close();
