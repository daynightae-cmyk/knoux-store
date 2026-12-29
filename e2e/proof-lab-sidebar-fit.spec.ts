import { test, expect } from '@playwright/test';

/**
 * VISUAL_R3 sidebar contract.
 *
 * The shared Build rail (`aside.r3-sidebar`) replaced the legacy flat
 * `.dev-sidebar nav` list. The 17 canonical destinations are unchanged, but
 * they are grouped into four collapsible `<details class="r3-nav-group">`
 * groups: the group holding the active destination auto-expands, the others
 * stay folded so the projects corner and dock are never overlapped. Inside a
 * short desktop viewport the sidebar itself must never overflow — only the
 * destinations list scrolls, in its own focusable region.
 */
test('all 17 Build destinations stay reachable on a short desktop viewport after reload', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'This contract targets a short desktop viewport.');

  await page.setViewportSize({ width: 1440, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  const sidebar = page.locator('aside.r3-sidebar');
  const nav = sidebar.locator('nav.r3-sidebar__nav');
  const groups = nav.locator('details.r3-nav-group');
  const links = nav.locator('a.r3-nav-link');

  const verify = async () => {
    await expect(sidebar).toBeVisible();
    await expect(nav).toBeVisible();

    // 17 = the 14 core destinations plus Free AI Universe, Market and Agents.
    // The exact count is the contract: dropping a destination has to fail here.
    await expect(groups).toHaveCount(4);
    await expect(links).toHaveCount(17);
    await expect(groups.locator('> summary small')).toHaveText(['4', '5', '5', '3']);

    // /build/engineering is active: its group auto-expanded and the link is
    // visible without any interaction.
    const active = nav.locator('a.r3-nav-link[href="/build/engineering"]');
    await expect(active).toHaveAttribute('aria-current', 'page');
    await expect(active).toBeVisible();

    // Every group opens inside the same nav; the rail never overflows itself
    // and the three pinned zones (nav, projects corner, dock) never overlap.
    // Only closed groups are opened — the active group's summary would
    // collapse its own destinations if clicked.
    for (const group of await groups.all()) {
      const open = await group.evaluate((el) => (el as HTMLDetailsElement).open);
      if (!open) await group.locator('> summary').click();
    }
    await expect(nav.locator('a.r3-nav-link:visible')).toHaveCount(17);

    const geometry = await sidebar.evaluate((element) => {
      const navEl = element.querySelector<HTMLElement>('nav.r3-sidebar__nav');
      const projects = element.querySelector<HTMLElement>('.r3-sidebar__projects');
      const dock = element.querySelector<HTMLElement>('.r3-sidebar__dock');
      if (!navEl || !projects || !dock) return null;
      const navRect = navEl.getBoundingClientRect();
      const projectsRect = projects.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      const asideRect = element.getBoundingClientRect();
      const scrollable = navEl.scrollHeight > navEl.clientHeight + 1;
      return {
        sidebarOverflow: element.scrollHeight - element.clientHeight,
        navBottom: navRect.bottom,
        projectsTop: projectsRect.top,
        projectsBottom: projectsRect.bottom,
        dockTop: dockRect.top,
        dockBottom: dockRect.bottom,
        asideBottom: asideRect.bottom,
        navScrollable: scrollable,
        navOverflowY: getComputedStyle(navEl).overflowY,
      };
    });
    expect(geometry).not.toBeNull();
    expect(geometry!.sidebarOverflow).toBeLessThanOrEqual(1);
    expect(geometry!.navBottom).toBeLessThanOrEqual(geometry!.projectsTop + 1);
    expect(geometry!.projectsBottom).toBeLessThanOrEqual(geometry!.dockTop + 1);
    expect(geometry!.dockBottom).toBeLessThanOrEqual(geometry!.asideBottom + 1);
    if (geometry!.navScrollable) expect(['auto', 'scroll']).toContain(geometry!.navOverflowY);

    // Each destination can be scrolled into its own list viewport.
    for (const href of ['/build/proof-lab', '/build/settings', '/build/free-ai-universe']) {
      const link = nav.locator(`a.r3-nav-link[href="${href}"]`);
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
      const inside = await link.evaluate((element) => {
        const list = element.closest('nav')!.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        return rect.top >= list.top - 1 && rect.bottom <= list.bottom + 1;
      });
      expect(inside, `${href} stays inside the destinations viewport`).toBe(true);
    }
  };

  await page.goto('/build/engineering');
  await verify();

  await page.reload();
  await verify();
});
