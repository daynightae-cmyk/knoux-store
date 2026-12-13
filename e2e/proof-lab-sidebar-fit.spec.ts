import { test, expect } from '@playwright/test';

test('all 17 Build destinations stay visible on a short desktop viewport after reload', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'This contract targets a short desktop viewport.');

  await page.setViewportSize({ width: 1440, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/engineering');

  // 17 = the 14 core destinations plus Free AI Universe, Market and Agents. The
  // exact count is the contract: dropping a destination has to fail here, not
  // pass silently.
  const nav = page.locator('.dev-sidebar nav');
  const links = nav.locator('a.dev-nav-link');

  await expect(links).toHaveCount(17);
  await expect(nav.locator('a[href="/build/proof-lab"]')).toBeVisible();
  await expect(nav.locator('a[href="/build/settings"]')).toBeVisible();

  const geometry = await nav.evaluate((element) => {
    const sidebar = element.closest('aside');
    if (!(sidebar instanceof HTMLElement)) return null;

    const sidebarBounds = sidebar.getBoundingClientRect();
    const linkBounds = Array.from(element.querySelectorAll('a')).map((link) => {
      const rect = link.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    });

    return {
      scrollHeight: sidebar.scrollHeight,
      clientHeight: sidebar.clientHeight,
      everyLinkInsideSidebar: linkBounds.every(
        ({ top, bottom }) => top >= sidebarBounds.top - 1 && bottom <= sidebarBounds.bottom + 1,
      ),
    };
  });

  expect(geometry).not.toBeNull();
  expect(geometry!.scrollHeight).toBeLessThanOrEqual(geometry!.clientHeight + 1);
  expect(geometry!.everyLinkInsideSidebar).toBe(true);

  await page.reload();
  await expect(nav.locator('a[href="/build/proof-lab"]')).toBeVisible();
  await expect(nav.locator('a[href="/build/settings"]')).toBeVisible();
  await expect(links).toHaveCount(17);
});
