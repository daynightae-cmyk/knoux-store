/**
 * KNOUx Worlds — targeted evidence shots.
 *
 * Captures one route at one viewport with explicit language, motion and WebGL
 * settings, prints the world stage state and any console errors, and writes
 * two PNGs: the full viewport and the first `[data-world-stage]` ancestor
 * section (or the stage itself when no section wraps it).
 *
 * Usage:
 *   node docs/worlds/shot-world.mjs --route /products --out docs/worlds/after/products-ar-desktop
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
};
const route = arg('route', '/products');
const out = resolve(process.cwd(), arg('out', 'docs/worlds/after/shot'));
const lang = arg('lang', 'ar');
const width = Number(arg('width', '1440'));
const height = Number(arg('height', '900'));
const motion = arg('motion', 'full'); // full | reduce
const webgl = arg('webgl', 'on'); // on | off
const wait = Number(arg('wait', '3200'));
const base = (process.env.WORLDS_BASE_URL ?? 'http://127.0.0.1:3311').replace(/\/$/, '');

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
  reducedMotion: motion === 'reduce' ? 'reduce' : 'no-preference',
  storageState: {
    cookies: [],
    origins: [
      {
        origin: base,
        localStorage: [
          { name: 'knoux_seen', value: '1' },
          { name: 'knoux.sentinel.language', value: lang },
        ],
      },
    ],
  },
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
if (webgl === 'off') {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (String(type).startsWith('webgl')) return null;
      return original.call(this, type, ...rest);
    };
  });
}
if (motion === 'reduce') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

const response = await page.goto(`${base}${route}`, { waitUntil: 'load', timeout: 90_000 });
await page.waitForTimeout(wait);

const state = await page.evaluate(() => {
  const stage = document.querySelector('[data-world-stage]');
  const canvases = Array.from(document.querySelectorAll('canvas')).map((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  });
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
  return {
    title: document.title,
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    stage: stage
      ? {
          world: stage.getAttribute('data-world-stage'),
          mode: stage.getAttribute('data-world-mode'),
          active: stage.getAttribute('data-world-active'),
          staticState: stage.querySelector('[data-world-static]')?.getAttribute('data-world-static') ?? null,
        }
      : null,
    canvases,
    overflow,
    gate: document.querySelector('[data-world-gate]')?.getAttribute('data-world-gate') ?? null,
    scrollHeight: document.documentElement.scrollHeight,
  };
});

const status = response?.status() ?? 0;
console.log(JSON.stringify({ route, lang, width, height, motion, webgl, status, ...state, errors }, null, 2));
await page.screenshot({ path: `${out}/viewport.png` });
const section = page.locator('[data-world-stage]').first().locator('xpath=ancestor::section[1]');
if ((await section.count()) > 0) {
  await section.screenshot({ path: `${out}/world.png` });
} else {
  await page.locator('[data-world-stage]').first().screenshot({ path: `${out}/stage.png` });
}
await browser.close();
process.exit(errors.length > 0 ? 1 : 0);
