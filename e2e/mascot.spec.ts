import { expect, test, type Page } from '@playwright/test';

/**
 * KNOuX Living Sentinel — browser contract.
 *
 * These specs run against a production build that was compiled with
 * NEXT_PUBLIC_KX_TEST_HOOKS=1 (webServer.env in playwright.config.ts), which
 * exposes `window.__kxMascot.emit`. The hook only feeds the SAME `reduce`
 * function the real runtime uses; it never renders anything by itself.
 */

type MascotEvent = Record<string, unknown> & { type: string; runId?: string };

declare global {
  interface Window {
    __kxMascot?: { emit: (event: MascotEvent) => void };
  }
}

const rig = (page: Page) => page.locator('[data-kx-mascot] svg').first();
// A rig renders two bubbles: the proactive suggestion (when one exists) and
// the mood caption that reports the live state. The mood caption is the last
// bubble in document order, so that is the contract surface here.
const bubble = (page: Page) => page.locator('[data-kx-mascot] [data-part="bubble"]').last();

async function openBuild(page: Page) {
  await page.goto('/build', { waitUntil: 'domcontentloaded' });
  await expect(rig(page)).toBeVisible({ timeout: 60_000 });
  await page.waitForFunction(() => Boolean(window.__kxMascot));
}

async function emit(page: Page, ...events: MascotEvent[]) {
  await page.evaluate((list) => {
    for (const event of list) window.__kxMascot?.emit(event);
  }, events);
}

test('the rig is pure vector: real <text> nodes, no images, no base64, ≤600 nodes', async ({ page }) => {
  await openBuild(page);
  const audit = await page.evaluate(() => {
    const svg = document.querySelector('[data-kx-mascot] svg');
    if (!svg) return null;
    const all = [svg, ...svg.querySelectorAll('*')];
    const backgrounds = all
      .map((node) => getComputedStyle(node).backgroundImage)
      .filter((value) => value && value !== 'none');
    const texts = [...svg.querySelectorAll('text')];
    const k = texts.find((node) => node.textContent === 'K');
    const ar = texts.find((node) => node.textContent === 'استجابة');
    return {
      nodes: all.length,
      images: svg.querySelectorAll('img, image, picture, video, canvas').length,
      backgrounds,
      base64: /data:image|base64/i.test(svg.outerHTML),
      hasK: Boolean(k),
      hasAr: Boolean(ar),
      kFont: k ? getComputedStyle(k).fontFamily : null,
      arFont: ar ? getComputedStyle(ar).fontFamily : null,
      kTag: k?.tagName.toLowerCase() ?? null,
      arTag: ar?.tagName.toLowerCase() ?? null,
      arabicToken: getComputedStyle(document.documentElement).getPropertyValue('--font-arabic').trim(),
    };
  });
  expect(audit).not.toBeNull();
  expect(audit!.nodes).toBeLessThanOrEqual(600);
  expect(audit!.images).toBe(0);
  expect(audit!.backgrounds).toEqual([]);
  expect(audit!.base64).toBe(false);
  expect(audit!.kTag).toBe('text');
  expect(audit!.arTag).toBe('text');
  expect(audit!.hasK).toBe(true);
  expect(audit!.hasAr).toBe(true);
  // The text nodes use the Arabic font token (--font-arabic from layout.tsx),
  // not a path or an image. Computed style resolves the variable, so compare
  // against the token's own computed value.
  expect(audit!.arabicToken.length).toBeGreaterThan(0);
  expect(audit!.kFont?.startsWith(audit!.arabicToken)).toBe(true);
  expect(audit!.arFont?.startsWith(audit!.arabicToken)).toBe(true);
});

test('a real failure drives error pose, anger and a caption with the literal code and location', async ({ page }) => {
  await openBuild(page);
  await emit(
    page,
    { type: 'gen.started', runId: 'e2e-error' },
    {
      type: 'gen.failed',
      runId: 'e2e-error',
      failure: {
        kind: 'typecheck',
        code: 'TS2322',
        file: 'src/Hub.tsx',
        line: 42,
        message: "Type 'string' is not assignable to type 'number'",
        attempt: 1,
      },
    },
  );

  await expect(rig(page)).toHaveAttribute('data-pose', 'error');
  await expect(rig(page)).toHaveAttribute('data-anger', '1');
  await expect(bubble(page)).toContainText('TS2322');
  await expect(bubble(page)).toContainText('src/Hub.tsx:42');
  await expect(bubble(page)).toContainText("Type 'string' is not assignable to type 'number'");
  await expect(bubble(page)).toContainText('غاضب لأن');

  // The visually hidden live region receives the same sentence (throttled, never dropped).
  const status = page.locator('[role="status"][data-part="announce"]');
  await expect(status).toContainText('TS2322', { timeout: 5_000 });
  await expect(status).toContainText('src/Hub.tsx:42');
});

test('anger follows the real attempt counter 1 → 2 → 3 and cools only on a real success', async ({ page }) => {
  await openBuild(page);
  await emit(page, { type: 'gen.started', runId: 'e2e-anger' });
  for (const attempt of [1, 2, 3, 4]) {
    await emit(page, {
      type: 'gen.failed',
      runId: 'e2e-anger',
      failure: { kind: 'build', message: 'failed to compile', attempt },
    });
    await expect(rig(page)).toHaveAttribute('data-anger', String(Math.min(3, attempt)));
  }
  await expect(rig(page)).toHaveAttribute('data-pose', 'error');

  await emit(page, { type: 'preview.ready', runId: 'e2e-anger' });
  await expect(rig(page)).toHaveAttribute('data-pose', 'success');
  await expect(rig(page)).toHaveAttribute('data-anger', '0');
  await expect(bubble(page)).toContainText('المعاينة جاهزة');
  await expect(bubble(page)).toContainText('أصلحتُ');
});

test('a stale run never changes the current run', async ({ page }) => {
  await openBuild(page);
  await emit(page, { type: 'gen.started', runId: 'old-run' }, { type: 'gen.started', runId: 'new-run' });
  await expect(rig(page)).toHaveAttribute('data-pose', 'idle');

  await emit(page, {
    type: 'gen.failed',
    runId: 'old-run',
    failure: { kind: 'typecheck', code: 'TS2322', file: 'src/Hub.tsx', line: 42, message: 'stale', attempt: 3 },
  });
  await expect(rig(page)).toHaveAttribute('data-pose', 'idle');
  await expect(rig(page)).toHaveAttribute('data-anger', '0');
  await expect(bubble(page)).toContainText('بدأ التوليد');

  // An event with an empty runId is rejected outright.
  await emit(page, { type: 'gen.failed', runId: '', failure: { kind: 'build', message: 'no run', attempt: 2 } });
  await expect(rig(page)).toHaveAttribute('data-pose', 'idle');
  await expect(rig(page)).toHaveAttribute('data-anger', '0');
});

test('the dock is fixed, keeps pointer-events off its container, never changes scrollHeight and never covers editor lines', async ({ page }) => {
  await openBuild(page);
  const before = await page.evaluate(() => document.documentElement.scrollHeight);

  await emit(
    page,
    { type: 'gen.started', runId: 'e2e-layout' },
    { type: 'gen.file.begin', runId: 'e2e-layout', path: 'src/components/build/r3/BuildStudio.tsx' },
    { type: 'gen.chunk', runId: 'e2e-layout', path: 'src/components/build/r3/BuildStudio.tsx', line: 12, lineLengths: [12, 48, 72, 36, 9, 61] },
    { type: 'gen.failed', runId: 'e2e-layout', failure: { kind: 'lint', code: 'no-unused-vars', file: 'src/Hub.tsx', line: 42, message: 'unused variable', attempt: 2 } },
  );
  await expect(rig(page)).toHaveAttribute('data-pose', 'error');
  await expect(rig(page)).toHaveAttribute('data-anger', '2');
  await page.waitForTimeout(350);

  const layout = await page.evaluate(() => {
    const dock = document.querySelector('[data-kx-mascot]') as HTMLElement | null;
    const svg = dock?.querySelector('svg') ?? null;
    const bub = dock?.querySelector('[data-part="bubble"]') as HTMLElement | null;
    if (!dock || !svg) return null;
    const d = dock.getBoundingClientRect();
    const s = svg.getBoundingClientRect();
    const b = bub?.getBoundingClientRect() ?? null;
    const lines = [...document.querySelectorAll<HTMLElement>('.bo-code__line, textarea.bo-code__body, [data-active-line]')];
    const overlaps = (a: DOMRect, c: DOMRect) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
    const covered = b ? lines.filter((line) => overlaps(b, line.getBoundingClientRect())).length : 0;
    return {
      position: getComputedStyle(dock).position,
      pointerEvents: getComputedStyle(dock).pointerEvents,
      scrollHeight: document.documentElement.scrollHeight,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      dock: { left: d.left, top: d.top, right: d.right, bottom: d.bottom },
      svg: { left: s.left, top: s.top, right: s.right, bottom: s.bottom, width: s.width },
      bubble: b ? { left: b.left, top: b.top, right: b.right, bottom: b.bottom } : null,
      editorLines: lines.length,
      covered,
    };
  });
  expect(layout).not.toBeNull();
  expect(layout!.position).toBe('fixed');
  expect(layout!.pointerEvents).toBe('none');
  expect(layout!.scrollHeight).toBe(before);
  expect(layout!.bubble).not.toBeNull();
  expect(layout!.covered).toBe(0);
  // The whole dock stays inside the viewport on every supported width.
  expect(layout!.dock.left).toBeGreaterThanOrEqual(0);
  expect(layout!.dock.top).toBeGreaterThanOrEqual(0);
  expect(layout!.dock.right).toBeLessThanOrEqual(layout!.innerWidth);
  expect(layout!.dock.bottom).toBeLessThanOrEqual(layout!.innerHeight);
});

test('reduced motion renders a static pose with no running animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openBuild(page);
  await emit(page, { type: 'gen.started', runId: 'e2e-motion' }, { type: 'gen.needs-input', runId: 'e2e-motion', reason: 'الخطة جاهزة للمراجعة' });
  await expect(rig(page)).toHaveAttribute('data-pose', 'waiting');
  await expect(bubble(page)).toContainText('الخطة جاهزة للمراجعة');
  const running = await page.evaluate(() => {
    const dock = document.querySelector('[data-kx-mascot]');
    if (!dock) return -1;
    return dock.getAnimations({ subtree: true }).filter((animation) => animation.playState === 'running').length;
  });
  expect(running).toBe(0);
  const transition = await rig(page).evaluate((node) => getComputedStyle(node).transitionDuration);
  expect(['0s', '0ms']).toContain(transition.split(',')[0].trim());
});
