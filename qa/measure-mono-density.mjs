import { chromium } from '@playwright/test';

/**
 * What a visitor's eye meets on the page.
 *
 * The dossier stack read as "one repeated monospace block" because eight
 * dossiers each repeated the same mono labels, paths, relation chips and
 * footer links. Counting elements is not the same as measuring repetition:
 * a repository path broken into five segments is five spans but one line of
 * reading. So this counts *blocks of reading* — the leaf elements that carry
 * a visitor's eye — and reports how many of them speak in monospace.
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
await page.locator('.engineering-dossier').first().waitFor();
await page.waitForTimeout(400);

const result = await page.evaluate(() => {
  const isMono = (family) => /mono/i.test(family);

  /** Leaf elements that carry visible text of their own. */
  const readingBlocks = (root) =>
    [...root.querySelectorAll('*')].filter((element) => {
      if (element.closest('[aria-hidden="true"]')) return false;
      const text = element.textContent?.trim() ?? '';
      if (!text) return false;
      // a leaf: no child element carries any of its text
      const childText = [...element.children].map((child) => child.textContent?.trim() ?? '').join('');
      return childText.length < text.length;
    });

  const dossier = document.querySelector('.engineering-dossier');
  const blocks = readingBlocks(dossier);
  const mono = blocks.filter((element) => isMono(getComputedStyle(element).fontFamily));

  // The full page: how much of the route speaks in monospace.
  const pageBlocks = readingBlocks(document.querySelector('main') ?? document.body);
  const pageMono = pageBlocks.filter((element) => isMono(getComputedStyle(element).fontFamily));

  const describe = (element) => ({
    tag: element.tagName.toLowerCase(),
    cls: (element.className || '').toString().split(/\s+/).filter(Boolean).slice(0, 2).join('.'),
    size: getComputedStyle(element).fontSize,
    text: (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40),
  });

  return {
    dossierBlocks: blocks.length,
    dossierMono: mono.length,
    dossierMonoRatio: blocks.length ? Number((mono.length / blocks.length).toFixed(3)) : 0,
    dossierMonoDetail: mono.map(describe),
    pageBlocks: pageBlocks.length,
    pageMono: pageMono.length,
    pageMonoRatio: pageBlocks.length ? Number((pageMono.length / pageBlocks.length).toFixed(3)) : 0,
    pageMonoDetail: pageMono.slice(0, 24).map(describe),
    perDossier: [...document.querySelectorAll('.engineering-dossier')].map((article) => {
      const articleBlocks = readingBlocks(article);
      const articleMono = articleBlocks.filter((element) => isMono(getComputedStyle(element).fontFamily));
      return { blocks: articleBlocks.length, mono: articleMono.length };
    }),
  };
});

console.log(JSON.stringify(result, null, 2));
await browser.close();
