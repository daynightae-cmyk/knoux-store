/**
 * Unified warm/cool rhythm — verification.
 *
 * The owner's direction: every section reads as a mix of the two authored
 * pigments (violet `--brand`, gold `--gold`), and every card answers the
 * pointer in the warm end of the ramp — hover, focus and selected.
 *
 * A screenshot alone cannot hold that claim: "it looks orangeish" is not a
 * receipt. This script reads the *computed* border and shadow colours of a
 * real card before and after the pointer enters it, converts them to HSL, and
 * asserts the hovered pigment is genuinely in the warm family rather than the
 * grey (`--text-2`) that the previous interaction language used.
 *
 *   node qa/visual-parity/warm-rhythm.mjs <outDir> [--route=/build/providers]
 *
 * Output: <outDir>/warm-<viewport>.png (rest) and warm-<viewport>-hover.png,
 * plus <outDir>/_warm_results.json.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'qa/visual-parity/warm-rhythm';
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const ROUTE = arg('route', '/build/providers');
const BASE = process.env.BASE_URL ?? 'http://localhost:3202';

const ALL_VIEWPORTS = [
  ['1672x941', { width: 1672, height: 941 }],
  ['1440x900', { width: 1440, height: 900 }],
  ['1366x768', { width: 1366, height: 768 }],
  ['1280x800', { width: 1280, height: 800 }],
  ['1024x768', { width: 1024, height: 768 }],
  ['768x1024', { width: 768, height: 1024 }],
  ['390x844', { width: 390, height: 844 }],
  ['360x800', { width: 360, height: 800 }],
];
const vpFilter = new Set(arg('viewports', '').split(',').filter(Boolean));
const VIEWPORTS = vpFilter.size ? ALL_VIEWPORTS.filter(([n]) => vpFilter.has(n)) : ALL_VIEWPORTS;

mkdirSync(outDir, { recursive: true });

/**
 * The card candidates, in priority order, as CSS-Module *local* names. Next
 * hashes the local name but keeps it as the suffix of the generated class, so
 * `[class*="catalogCard"]` still reaches a hashed `k3f9_catalogCard`.
 */
const CARD_SELECTORS = [
  '[class*="tabPane"] button',
  '[class*="routerActions"] button',
  '[class*="catalogCard"]',
  '[class*="discoveryCard"]',
  '[class*="listItem"]',
  '[class*="node"]',
];

const browser = await chromium.launch();
const results = [];

for (const [vpName, viewport] of VIEWPORTS) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const record = { viewport: vpName, route: ROUTE, selector: null, ok: false };

  try {
    await page.goto(`${BASE}${ROUTE}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);

    // The orbit stage animates its nodes with `nodeOrbit`, which moves a node
    // out from under the pointer mid-measurement and makes `:hover` look dead.
    // Freezing animation is a measurement condition, not a product behaviour:
    // it changes nothing that ships, and without it the reading is noise.
    await page.addStyleTag({
      content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}',
    });

    // Pick the first card family that is actually present, visible, and NOT
    // already in its selected state — a card that is already active cannot
    // show a hover delta, and reading its selected pigment would prove the
    // wrong claim.
    let target = null;
    for (const selector of CARD_SELECTORS) {
      const all = page.locator(selector);
      const count = await all.count();
      for (let i = 0; i < Math.min(count, 12); i++) {
        const candidate = all.nth(i);
        const state = await candidate
          .evaluate((el) => ({
            pressed: el.getAttribute('aria-pressed'),
            selected: el.getAttribute('aria-selected'),
            cls: String(el.className ?? ''),
          }))
          .catch(() => null);
        if (!state) continue;
        if (state.pressed === 'true' || state.selected === 'true') continue;
        if (/\b(active|selected|current)\b/i.test(state.cls)) continue;
        const box = await candidate.boundingBox().catch(() => null);
        if (box && box.width > 8 && box.height > 8) {
          target = { selector, locator: candidate, box };
          break;
        }
      }
      if (target) break;
    }

    if (!target) {
      record.error = 'no un-selected card surface found on the route';
    } else {
      record.selector = target.selector;

      const read = () =>
        target.locator.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            borderColor: cs.borderTopColor,
            backgroundColor: cs.backgroundColor,
            color: cs.color,
            boxShadow: cs.boxShadow,
            borderWidth: cs.borderTopWidth,
          };
        });

      const rest = await page.mouse.move(0, 0).then(() => page.waitForTimeout(180)).then(read);
      await page.screenshot({ path: join(outDir, `warm-${vpName}.png`) });

      await target.locator.hover({ force: true });
      await page.waitForTimeout(420);
      const hover = await read();
      await page.screenshot({ path: join(outDir, `warm-${vpName}-hover.png`) });

      // Chromium reports a `color-mix()` result as `color(srgb r g b / a)`
      // with 0–1 channels, not as `rgb()`. A parser that only understood
      // `rgb()` silently returned null here and made a correct warm hover look
      // like a failure, so both notations are handled.
      const toRgb = (css) => {
        if (!css) return null;
        const fn = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
        if (fn) return fn.slice(1, 4).map(Number);
        const srgb = css.match(/color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
        if (srgb) return srgb.slice(1, 4).map((v) => Math.round(Number(v) * 255));
        const hex = css.match(/#([0-9a-f]{6})\b/i);
        if (hex) return [0, 2, 4].map((o) => parseInt(hex[1].slice(o, o + 2), 16));
        return null;
      };

      // HSL is the honest discriminator here: the old language hovered to a
      // near-grey (saturation ~0). A warm pigment is saturated and sits in the
      // amber/gold arc of the wheel.
      const toHsl = (css) => {
        const rgb = toRgb(css);
        if (!rgb) return null;
        const [r, g, b] = rgb.map((v) => v / 255);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const l = (max + min) / 2;
        const d = max - min;
        const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
        let h = 0;
        if (d !== 0) {
          if (max === r) h = ((g - b) / d) % 6;
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60;
          if (h < 0) h += 360;
        }
        return { h: Math.round(h), s: Number(s.toFixed(3)), l: Number(l.toFixed(3)) };
      };

      const restHsl = toHsl(rest.borderColor);
      const hoverHsl = toHsl(hover.borderColor);
      const shadowHsl = toHsl(hover.boxShadow);

      record.rest = { ...rest, hsl: restHsl };
      record.hover = { ...hover, hsl: hoverHsl };
      record.shadowHsl = shadowHsl;

      // Warm family: amber → gold → copper, i.e. hue roughly 20°–70°.
      const inWarmArc = (hsl) => !!hsl && hsl.s >= 0.25 && hsl.h >= 20 && hsl.h <= 70;
      const changed = (key) => rest[key] !== hover[key];
      record.checks = {
        // The hovered border must be a warm pigment, not grey and not the
        // unmodified violet (violet sits near 260°).
        hoverBorderWarm: inWarmArc(hoverHsl),
        // The interaction must actually register a change somewhere. Hover may
        // legitimately answer in the border, the fill or the glow.
        changedOnHover: changed('borderColor') || changed('backgroundColor') || changed('boxShadow'),
        // The glow, where the card has one, is warm too.
        shadowWarmOrAbsent: !hover.boxShadow || hover.boxShadow === 'none' || inWarmArc(shadowHsl),
      };
      record.ok = record.checks.hoverBorderWarm && record.checks.changedOnHover;
    }
  } catch (error) {
    record.error = String(error.message ?? error);
  }

  results.push(record);
  await context.close();
}

await browser.close();

const summary = {
  route: ROUTE,
  base: BASE,
  viewports: results.length,
  passing: results.filter((r) => r.ok).length,
  failing: results.filter((r) => r.ok === false).map((r) => r.viewport),
  results,
};
writeFileSync(join(outDir, '_warm_results.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ passing: summary.passing, viewports: summary.viewports, failing: summary.failing, results }, null, 1));
process.exitCode = summary.failing.length ? 1 : 0;
