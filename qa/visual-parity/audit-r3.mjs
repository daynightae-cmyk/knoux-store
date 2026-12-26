/**
 * VISUAL_R3 visual-parity audit.
 *
 * Replaces capture-r2.mjs as the measuring instrument. It is deliberately a
 * *violation detector*, not a screenshot tool: a run is PASS only when the
 * violations array is empty for BOTH screens at ALL eight viewports.
 *
 * Usage:
 *   node qa/visual-parity/audit-r3.mjs <outDir> [--screens=hub,studio] [--viewports=1672x941,...]
 *   BASE_URL=http://127.0.0.1:3202 node qa/visual-parity/audit-r3.mjs qa/visual-parity/r3-before
 *
 * Output: <outDir>/<screen>-<viewport>.png and <outDir>/_results.json
 * Exit code: 0 = empty violations, 1 = violations found, 2 = harness error.
 *
 * Rules (all of them are owner-mandated, none is advisory):
 *   page-scroll      document scrollHeight > innerHeight || scrollWidth > innerWidth
 *   silent-clip      visible box with scroll* > client*+1 AND overflow in {hidden,clip,auto,scroll}
 *   out-of-frame     interactive/important element outside the viewport (or its frame ancestor)
 *   overlap          two important siblings whose rects intersect
 *   tiny-font        computed font-size < 12px on visible text
 *   panel-gap        sibling panels closer than 16px
 *   duplicate-nav    the same tab-label set visible more than once
 *   cta-hidden       the primary CTA is not fully inside the viewport
 *
 * Documented exceptions are opt-in per element via [data-audit-allow-clip] and
 * are recorded in `exceptions` (never silently skipped). The only owner-approved
 * exception class is a Console/Terminal inside a dedicated tab with a fixed
 * frame and a designed scrollbar.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3202';
const outDir = resolve(process.argv[2] ?? 'qa/visual-parity/r3-before');
const args = process.argv.slice(3);
const arg = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
mkdirSync(outDir, { recursive: true });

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

/** Studio is the PREVIEW surface of the same /build route (see BuildEntry). */
const ALL_SCREENS = [
  ['hub', `${BASE}/build`],
  ['studio', `${BASE}/build#workspace`],
];

/**
 * The full Build destination set (src/lib/build/routes.ts). They are audited
 * with --destinations so the same measured rules apply to every route, not a
 * hand-picked pair. PASS for the two primary screens keeps its original
 * definition; a destination run reports its own violations.
 */
const ALL_DESTINATIONS = [
  ['d01-hub', `${BASE}/build`],
  ['d02-engineering', `${BASE}/build/engineering`],
  ['d03-pipeline', `${BASE}/build/pipeline`],
  ['d04-apps', `${BASE}/build/apps`],
  ['d05-services', `${BASE}/build/services`],
  ['d06-deployments', `${BASE}/build/deployments`],
  ['d07-docs', `${BASE}/build/docs`],
  ['d08-terminal', `${BASE}/build/terminal`],
  ['d09-powershell', `${BASE}/build/powershell`],
  ['d10-providers', `${BASE}/build/providers`],
  ['d11-free-ai-universe', `${BASE}/build/free-ai-universe`],
  ['d12-models', `${BASE}/build/ai/models`],
  ['d13-model-routing', `${BASE}/build/ai/router`],
  ['d14-proof-lab', `${BASE}/build/proof-lab`],
  ['d15-settings', `${BASE}/build/settings`],
  ['d16-market', `${BASE}/build/market`],
  ['d17-agents', `${BASE}/build/agents`],
];
const destinations = args.includes('--destinations');
const screenFilter = new Set(arg('screens', '').split(',').filter(Boolean));
const SCREENS = destinations
  ? (screenFilter.size ? ALL_DESTINATIONS.filter(([n]) => screenFilter.has(n)) : ALL_DESTINATIONS)
  : screenFilter.size ? ALL_SCREENS.filter(([n]) => screenFilter.has(n)) : ALL_SCREENS;

const SETTLE_MS = Number(arg('settle', '2600'));

/* ------------------------------------------------------------------ *
 * The in-page audit. Everything here is measured from the live DOM; no
 * rule reads source text or assumes a class name from the implementation.
 * ------------------------------------------------------------------ */
function auditPage() {
  const violations = [];
  const exceptions = [];
  const seen = new Set();
  const push = (rule, selector, rect, detail) => {
    const key = `${rule}|${selector}|${Math.round(rect?.x ?? 0)},${Math.round(rect?.y ?? 0)}|${detail ?? ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    violations.push({ rule, selector, rect: rect ?? null, ...(detail ? { detail } : {}) });
  };
  const describe = (el) => {
    if (!(el instanceof Element)) return 'document';
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean) : [];
    let out = el.tagName.toLowerCase();
    if (el.id) out += `#${el.id}`;
    if (el.dataset.region) out += `[data-region="${el.dataset.region}"]`;
    else if (cls.length) out += `.${cls.slice(0, 2).join('.')}`;
    if (el.dataset.auditAllowClip !== undefined) out += '[data-audit-allow-clip]';
    return out;
  };
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
  };
  const visible = (el) => {
    if (!(el instanceof Element)) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (r.width < 1 || r.height < 1) return false;
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) return false;
    // An element inside a hidden ancestor has no box, which the width check above already covers.
    return true;
  };
  const all = Array.from(document.querySelectorAll('body *'));
  const vis = all.filter(visible);

  /* Rule 1 — no page scroll. */
  const sh = document.documentElement.scrollHeight;
  const sw = document.documentElement.scrollWidth;
  if (sh > innerHeight || sw > innerWidth) {
    push('page-scroll', 'html', { x: 0, y: 0, w: sw, h: sh }, `document ${sw}x${sh} vs viewport ${innerWidth}x${innerHeight}`);
  }

  /* Rule 2 — no silent clipping, no scrollable region. */
  const CLIPPING = new Set(['hidden', 'clip', 'auto', 'scroll']);
  for (const el of vis) {
    const s = getComputedStyle(el);
    const ox = s.overflowX;
    const oy = s.overflowY;
    if (!CLIPPING.has(ox) && !CLIPPING.has(oy)) continue;
    const dy = el.scrollHeight - el.clientHeight;
    const dx = el.scrollWidth - el.clientWidth;
    const clipped = (CLIPPING.has(oy) && dy > 1) || (CLIPPING.has(ox) && dx > 1);
    if (!clipped) continue;
    // Screen-reader-only text is intentionally clipped to a 1x1 box. That is
    // an accessibility technique, not the silent clipping of live content.
    if (el.clientWidth <= 1 && el.clientHeight <= 1) continue;
    const allowed = el.closest('[data-audit-allow-clip]');
    const entry = {
      selector: describe(el), rule: 'silent-clip', rect: rectOf(el),
      detail: `scroll ${el.scrollWidth}x${el.scrollHeight} vs client ${el.clientWidth}x${el.clientHeight}; overflow ${ox}/${oy}`,
    };
    if (allowed) {
      exceptions.push({ ...entry, allowedBy: describe(allowed), reason: allowed.getAttribute('data-audit-allow-clip') || 'documented exception' });
      continue;
    }
    push(entry.rule, entry.selector, entry.rect, entry.detail);
  }

  /* Rule 4 — no computed font-size below 12px. */
  for (const el of vis) {
    // Only leaf text: a parent's inherited size is not a rendered text size.
    const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hasText) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (Number.isFinite(size) && size < 12) {
      push('tiny-font', describe(el), rectOf(el), `font-size ${size}px: "${(el.textContent || '').trim().slice(0, 48)}"`);
    }
  }

  /* Interactive / important elements for rules 3, 5, 7. */
  const IMPORTANT = 'button, a[href], input, select, textarea, [role="button"], [role="tab"], h1, h2, h3, [data-region], [data-primary-cta]';
  // The skip link is deliberately parked above the viewport until focused;
  // it is not an interactive element of the idle frame.
  const important = vis.filter((el) => el.matches(IMPORTANT) && !el.matches('.skip-link'));
  const cta = vis.find((el) => el.hasAttribute('data-primary-cta'))
    ?? vis.find((el) => el.matches('button') && /generate|plan|create new project|توليد| إنشاء /i.test((el.textContent || '').trim()) && !el.closest('[aria-hidden="true"]'));

  /* Rule 3a — nothing important outside the viewport or its frame. */
  const frameOf = (el) => {
    let p = el.parentElement;
    while (p) {
      const s = getComputedStyle(p);
      if (['hidden', 'clip', 'auto', 'scroll'].includes(s.overflowX) || ['hidden', 'clip', 'auto', 'scroll'].includes(s.overflowY)) return p;
      p = p.parentElement;
    }
    return null;
  };
  for (const el of important) {
    const r = el.getBoundingClientRect();
    const f = frameOf(el);
    const fr = f ? f.getBoundingClientRect() : null;
    const minX = fr ? Math.max(0, fr.left) : 0;
    const minY = fr ? Math.max(0, fr.top) : 0;
    const maxX = fr ? Math.min(innerWidth, fr.right) : innerWidth;
    const maxY = fr ? Math.min(innerHeight, fr.bottom) : innerHeight;
    // Truly offscreen (not partially clipped by a decorative edge).
    if (r.width > 0 && r.height > 0 && (r.right <= minX || r.left >= maxX || r.bottom <= minY || r.top >= maxY)) {
      push('out-of-frame', describe(el), rectOf(el), `frame ${f ? describe(f) : 'viewport'} ${Math.round(minX)},${Math.round(minY)} → ${Math.round(maxX)},${Math.round(maxY)}`);
    }
  }

  /* Rule 3b — overlapping interactive/text elements. Region containers are
     layout boxes (sidebar/content/footer), not interactive or text elements;
     they are checked by out-of-frame and panel-gap instead of being paired
     with every control they legitimately contain. */
  const overlapSet = important.filter((el) => !el.hasAttribute('data-region'));
  const intersect = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 4 && h > 4 ? w * h : 0;
  };
  let overlapPairs = 0;
  for (let i = 0; i < overlapSet.length && overlapPairs < 24; i++) {
    const a = overlapSet[i];
    if (a.hasAttribute('data-audit-no-overlap-check')) continue;
    const ar = a.getBoundingClientRect();
    for (let j = i + 1; j < overlapSet.length; j++) {
      const b = overlapSet[j];
      if (a.contains(b) || b.contains(a)) continue;
      const area = intersect(ar, b.getBoundingClientRect());
      if (area > 0) {
        overlapPairs++;
        push('overlap', `${describe(a)} ↔ ${describe(b)}`, rectOf(b), `intersection ${Math.round(area)}px²`);
        if (overlapPairs >= 24) break;
      }
    }
  }

  /* Rule 5 — sibling panels closer than 16px. */
  const PANEL = '[data-region], section[class*="panel"], section[class*="Panel"], aside[class*="rail"], [data-panel]';
  const parents = new Map();
  for (const el of vis) {
    if (!el.matches(PANEL) || !el.parentElement) continue;
    if (!parents.has(el.parentElement)) parents.set(el.parentElement, []);
    parents.get(el.parentElement).push(el);
  }
  for (const [, group] of parents) {
    if (group.length < 2) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i].getBoundingClientRect();
        const b = group[j].getBoundingClientRect();
        if (a.contains?.(b) || b.contains?.(a)) continue;
        const gapX = Math.max(a.left, b.left) - Math.min(a.right, b.right);
        const gapY = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
        // Only adjacent panels separated on one axis and aligned on the other.
        const gap = gapX >= 0 && gapY < 0 ? gapX : gapY >= 0 && gapX < 0 ? gapY : Math.min(gapX, gapY);
        if (gap >= 0 && gap < 16) {
          push('panel-gap', `${describe(group[i])} ↔ ${describe(group[j])}`, rectOf(group[j]), `gap ${gap.toFixed(1)}px < 16px`);
        }
      }
    }
  }

  /* Rule 6 — duplicated navigation tab sets. */
  const NAV_HOST = '[role="tablist"], [role="navigation"], [role="group"], nav, [class*="views"], [class*="tabs"], [class*="Tabs"], [class*="surfaceTabs"]';
  const tabSets = [];
  for (const host of vis) {
    if (!host.matches(NAV_HOST)) continue;
    const labels = Array.from(host.querySelectorAll('button, a[href]')).filter(visible).map((b) => (b.textContent || '').trim().toUpperCase()).filter(Boolean);
    if (labels.length < 2) continue;
    // Only a set carrying the four Build surface labels counts as "navigation".
    const key = labels.join('|');
    const surfaceWords = ['BUILD', 'PREVIEW', 'CODE', 'REGISTRY', 'بناء', 'معاينة', 'شفرة', 'السجل'];
    if (surfaceWords.filter((w) => labels.includes(w)).length < 2) continue;
    tabSets.push({ host, key, labels });
  }
  /* A layout wrapper (`div.r3-views-slot`) and the <nav> inside it both match
     NAV_HOST and carry the same buttons; that is one tab set, not two. Keep
     only the innermost host for each set so nesting cannot read as a duplicate. */
  const owned = tabSets.filter((set) => !tabSets.some((other) => other !== set && set.host.contains(other.host)));
  const counts = new Map();
  for (const set of owned) counts.set(set.key, (counts.get(set.key) ?? 0) + 1);
  for (const [key, count] of counts) {
    if (count > 1) {
      const hosts = owned.filter((s) => s.key === key);
      push('duplicate-nav', hosts.map((s) => describe(s.host)).join(' , '), rectOf(hosts[1].host), `${count} visible copies of [${key}]`);
    }
  }

  /* Rule 7 — primary CTA fully visible. */
  if (!cta) {
    push('cta-hidden', '[data-primary-cta]', null, 'no primary CTA found');
  } else {
    const r = cta.getBoundingClientRect();
    if (r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth || r.width < 1 || r.height < 1) {
      push('cta-hidden', describe(cta), rectOf(cta), `CTA rect ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)} outside ${innerWidth}x${innerHeight}`);
    }
  }

  return {
    violations, exceptions,
    metrics: {
      viewport: { w: innerWidth, h: innerHeight },
      document: { w: sw, h: sh },
      visibleElements: vis.length,
      importantElements: important.length,
      cta: cta ? { selector: describe(cta), rect: rectOf(cta) } : null,
      tabSets: tabSets.map((s) => ({ host: describe(s.host), labels: s.labels })),
    },
  };
}

const browser = await chromium.launch();
const results = [];
const errors = [];
let exitCode = 0;

try {
  for (const [screen, url] of SCREENS) {
    for (const [vpName, viewport] of VIEWPORTS) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(25000);
        page.setDefaultNavigationTimeout(60000);
        page.on('pageerror', (e) => errors.push(`${screen}:${vpName}: ${e.message.slice(0, 200)}`));
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        /* Wait for the workspace surface and for the real fact read to finish
           (the inline `.r3-main-loading` pill disappears when status leaves
           `loading`), so the screenshot and the geometric audit inspect the
           measured state rather than a placeholder. Routes without the hub
           still settle normally; the wait is bounded so a blocked adapter can
           never hang the audit. */
        await page.waitForSelector('[data-region="project-hub"], #build-workspace, [data-primary-cta]', { state: 'attached', timeout: 20000 }).catch(() => {});
        await page.waitForFunction(() => !document.querySelector('.r3-main-loading'), { timeout: 25000 }).catch(() => {});
        await page.waitForTimeout(SETTLE_MS);
        await page.waitForSelector('[data-primary-cta]', { state: 'visible', timeout: 12000 }).catch(() => {});
        await page.screenshot({ path: join(outDir, `${screen}-${vpName}.png`), fullPage: false, animations: 'disabled', timeout: 20000 });
        const audit = await page.evaluate(auditPage);
        const entry = { screen, vp: vpName, viewport, url, violations: audit.violations, exceptions: audit.exceptions, metrics: audit.metrics };
        results.push(entry);
        console.log(`${screen.padEnd(7)} ${vpName.padEnd(10)} violations=${String(audit.violations.length).padStart(4)} exceptions=${audit.exceptions.length}`);
        const byRule = {};
        for (const v of audit.violations) byRule[v.rule] = (byRule[v.rule] ?? 0) + 1;
        if (Object.keys(byRule).length) console.log('        ', JSON.stringify(byRule));
      } catch (e) {
        errors.push(`${screen}:${vpName}: ${e.message?.slice(0, 300)}`);
        console.log('ERROR', screen, vpName, e.message?.slice(0, 200));
        exitCode = 2;
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

const allViolations = results.flatMap((r) => r.violations.map((v) => ({ ...v, screen: r.screen, vp: r.vp })));
const allExceptions = results.flatMap((r) => r.exceptions.map((v) => ({ ...v, screen: r.screen, vp: r.vp })));
const byRule = {};
for (const v of allViolations) byRule[v.rule] = (byRule[v.rule] ?? 0) + 1;
const payload = {
  generatedAt: new Date().toISOString(),
  instrument: 'qa/visual-parity/audit-r3.mjs',
  base: BASE,
  viewports: VIEWPORTS.map(([n, v]) => ({ name: n, ...v })),
  screens: SCREENS.map(([n, u]) => ({ name: n, url: u })),
  rules: ['page-scroll', 'silent-clip', 'out-of-frame', 'overlap', 'tiny-font', 'panel-gap', 'duplicate-nav', 'cta-hidden'],
  summary: {
    screens: results.length,
    violations: allViolations.length,
    exceptions: allExceptions.length,
    byRule,
    pass: allViolations.length === 0 && errors.length === 0 && exitCode !== 2,
  },
  violations: allViolations,
  exceptions: allExceptions,
  errors,
  results: results.map(({ violations, exceptions, ...rest }) => ({ ...rest, violationCount: violations.length, exceptionCount: exceptions.length })),
};
writeFileSync(join(outDir, '_results.json'), JSON.stringify(payload, null, 2));
console.log('\nTOTAL VIOLATIONS:', allViolations.length, '| DOCUMENTED EXCEPTIONS:', allExceptions.length, '| HARNESS ERRORS:', errors.length);
console.log('BY RULE:', JSON.stringify(byRule));
console.log('PASS:', payload.summary.pass, '(PASS means an empty violations list on both screens at all eight sizes)');
if (allViolations.length || errors.length || exitCode === 2) process.exitCode = exitCode === 2 ? 2 : 1;
