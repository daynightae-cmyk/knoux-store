import { test, expect, type Page } from '@playwright/test';
import { intelligenceFixture, planFixture, generateContract } from './fixtures/build-generator';

/**
 * VISUAL_R3 §1.3: on the Project Hub the assistant composer lives in a drawer
 * launched from the rail. Wide containers keep the launcher strip visible;
 * containers at or below 900px (`@container project-hub`) move the three rail
 * panels behind the `Rail panels` tablist, so the real visitor path there is:
 * Assistant rail tab → launcher strip → drawer. Select the tab only when the
 * launcher itself is hidden, then open the drawer from the launcher — the
 * same entry points `build-model-control.spec.ts` and `routes.spec.ts` use.
 */
async function openAssistantComposer(page: Page) {
  const launcher = page.locator('[data-region="hub-assistant-launcher"] button');
  const assistantTab = page.getByRole('tab', { name: 'Assistant', exact: true });
  await expect(launcher.or(assistantTab).first()).toBeVisible();
  if (!(await launcher.isVisible())) await assistantTab.click();
  await launcher.click();
  await expect(page.getByRole('dialog', { name: 'KNOuX Assistant' })).toBeVisible();
}

test('one persistent sky follows real request boundaries and returns to ambient outside Build', async ({ page }) => {
  await intelligenceFixture(page);
  let release: (() => void) | undefined;
  const preparing = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/api/build/ai/prepare', async (route) => { await preparing; await route.fulfill({ json: { decision: { selected: null, blocker: 'Explicit provider-blocked fixture' }, state: 'PROVIDER_BLOCKED' } }); });
  // The R3 shell mounts no home link by design (the site header is unmounted
  // on Build routes), so the test uses the two real navigations a visitor
  // has: the site's own Build navigation link into /build, and the browser
  // Back button out. Both stay inside the App Router document, so the
  // root-level sky canvas is never remounted — that persistence is exactly
  // what this test measures. The legacy exit this test used to click
  // (`.dev-sidebar__brand a[href="/"]`) no longer exists on R3.
  await page.goto('/');
  const headerEntry = page.locator('.desktop-nav a[href="/build"]');
  if (await headerEntry.isVisible()) {
    await headerEntry.click();
  } else {
    await page.locator('.mobile-toggle').click();
    await page.locator('.mobile-panel a[href="/build"]').first().click();
  }
  await expect(page).toHaveURL(/\/build$/);
  const sky = page.locator('.store-starfield');
  await sky.evaluate((element) => element.setAttribute('data-persistence-proof', 'canonical-sky'));
  await expect(sky).toHaveAttribute('data-starfield-phase', 'ambient');
  await openAssistantComposer(page);
  await generateContract(page); await expect(sky).toHaveAttribute('data-starfield-phase', 'resolving');
  release?.(); await expect(sky).toHaveAttribute('data-starfield-phase', 'blocked');
  await planFixture(page); await generateContract(page);
  await expect(sky).toHaveAttribute('data-starfield-phase', 'planned');
  await expect(sky).toHaveAttribute('data-persistence-proof', 'canonical-sky');
  expect(Number(await sky.getAttribute('data-source-nodes'))).toBeGreaterThan(14);
  await expect(sky).toHaveCount(1);
  await page.goBack();
  await expect(sky).toHaveAttribute('data-starfield-phase', 'ambient');
  await expect(sky).toHaveAttribute('data-persistence-proof', 'canonical-sky');
});

test('real stream boundaries drive routing then generating, and reduced motion remains static', async ({ page }) => {
  await intelligenceFixture(page);
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { decision: { selected: { providerId: 'gemini', modelId: 'contract-thinking' }, reasons: [], fallbackChain: [] } } }));
  let release: (() => void) | undefined;
  const response = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/api/build/ai/stream', async (route) => { await response; await route.fulfill({ contentType: 'text/event-stream', body: 'data: {"delta":"","done":true,"error":{"safeMessage":"Explicit fixture refusal"}}\n\n' }); });
  await page.goto('/build');
  const sky = page.locator('.store-starfield');
  await openAssistantComposer(page);
  await generateContract(page); await expect(sky).toHaveAttribute('data-starfield-phase', 'routing');
  const hash = () => sky.evaluate((canvas: HTMLCanvasElement) => { let result = 2166136261; for (const value of canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data) result = Math.imul(result ^ value, 16777619); return result; });
  await expect(sky).toHaveAttribute('data-motion', 'static');
  await expect(sky).toHaveAttribute('data-painted-phase', 'routing');
  // Prime readback: Chrome can migrate the backing store on its first pixel read.
  await hash();
  const initial = await hash(); const paints = await sky.getAttribute('data-static-paint-count');
  await page.waitForTimeout(200); expect(await sky.getAttribute('data-static-paint-count')).toBe(paints); expect(await hash()).toBe(initial);
  release?.(); await expect(sky).toHaveAttribute('data-starfield-phase', 'blocked');
  expect(await sky.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe('none');
});
