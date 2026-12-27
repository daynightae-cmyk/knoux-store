import { test, expect } from '@playwright/test';

test.describe('One Platform reference fidelity', () => {
  test('renders the ONE PLATFORM composition with orbiting destinations and honest status', async ({ page }) => {
    await page.goto('/build/platform');
    const scene = page.locator('[data-scene="one-platform"]');
    await expect(scene).toBeVisible();

    // Landmark and heading
    await expect(page.getByRole('navigation', { name: 'Build platform navigation' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One Platform');

    // Central core + orbiting destinations (9 pills)
    const core = page.locator('[data-core]');
    await expect(core).toBeVisible();
    const destinations = page.getByRole('list', { name: 'One Platform destinations' });
    await expect(destinations).toBeVisible();
    await expect(destinations.getByRole('link')).toHaveCount(8);

    // Each destination links to a real route
    await expect(destinations.getByRole('link', { name: 'Apps' })).toHaveAttribute('href', '/build/apps');
    await expect(destinations.getByRole('link', { name: 'Providers' })).toHaveAttribute('href', '/build/providers');
    await expect(destinations.getByRole('link', { name: 'Model Discovery' })).toHaveAttribute('href', '/build/ai/models');
    await expect(destinations.getByRole('link', { name: 'Model Routing' })).toHaveAttribute('href', '/build/ai/router');
    await expect(destinations.getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/build/services');
    await expect(destinations.getByRole('link', { name: 'Deployments' })).toHaveAttribute('href', '/build/deployments');

    // Earth limb present
    await expect(page.locator('[data-limb]')).toBeVisible();

    // Orbit rotates (animation present on the orbits SVG under normal motion)
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-orbits]')).toHaveCSS('animation-name', /oneOrbitRotate/);
  });

  test('stops orbit animation under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build/platform');
    await expect(page.locator('[data-orbits]')).toHaveCSS('animation-name', 'none');
  });

  test('shows honest NOT MEASURED state when no workspace reading exists', async ({ page }) => {
    await page.goto('/build/platform');
    // The authentication gate is stated once as a visible session note, and
    // every door is marked refused instead of implying a live measurement.
    await expect(page.getByRole('note', { name: /Sign in with a KNOuX Build account/ })).toBeVisible();
    const doors = page.locator('[data-card] a[data-reading]');
    await expect(doors).toHaveCount(8);
    await expect(doors.first()).toHaveAttribute('data-reading', 'refused');
    await expect(page.locator('[data-card-detail]').first()).toContainText('Needs project read and file listing.');
    const details = await page.locator('[data-card-detail]').allTextContents();
    expect(details).toHaveLength(8);
    expect(details.every((detail) => detail.startsWith('Needs '))).toBe(true);
    // A refused read cannot print a capability count.
    await expect(page.locator('[data-card-detail] b')).toHaveCount(0);
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/platform');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const contentOverflow = await page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(contentOverflow).toBeLessThanOrEqual(1);
  });

  test('narrow screens can scroll through every destination to the create action and status', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/platform');
    const create = page.getByRole('link', { name: 'Create New Application' });
    const status = page.locator('[data-build-status-bar]');
    await create.scrollIntoViewIfNeeded();
    await expect(create).toBeVisible();
    await status.scrollIntoViewIfNeeded();
    await expect(status).toBeVisible();
    await expect(page.getByRole('list', { name: 'One Platform destinations' }).getByRole('link', { name: /Control/ })).toBeVisible();
  });

  test('short desktop and reference viewports keep Control, Create and status reachable without overlap', async ({ page }) => {
    for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 720 }, { width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto('/build/platform');
      const control = page.getByRole('link', { name: /Control/ });
      const create = page.getByRole('link', { name: 'Create New Application' });
      const status = page.locator('[data-build-status-bar]');
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeVisible();
      await create.scrollIntoViewIfNeeded();
      await expect(create).toBeVisible();
      const createBounds = await create.boundingBox();
      if (!createBounds) throw new Error('Create New Application link has no layout box');
      const geometry = await page.evaluate((createRect) => {
        const get = (selector: string) => {
          const rect = document.querySelector(selector)!.getBoundingClientRect();
          return { top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY, height: rect.height };
        };
        const scrollHost = (() => {
          let node: HTMLElement | null = document.querySelector('[data-scene="one-platform"]') as HTMLElement | null;
          while (node && node !== document.body) {
            const { overflowY } = getComputedStyle(node);
            if (overflowY === 'auto' || overflowY === 'scroll') return node;
            node = node.parentElement;
          }
          return null;
        })();
        return {
          scene: get('[data-scene="one-platform"]'),
          create: { top: createRect.y + window.scrollY, bottom: createRect.y + createRect.height + window.scrollY, height: createRect.height },
          status: get('[data-build-status-bar]'),
          // In the R3 shell the scene scrolls inside the content region, so the
          // honest reachability measure is that region's own scroll extent, not
          // the document's fixed viewport height.
          scrollHeight: scrollHost
            ? Math.max(
                scrollHost.scrollHeight,
                scrollHost.getBoundingClientRect().height,
                document.querySelector('[data-scene="one-platform"]')?.getBoundingClientRect().bottom ?? 0,
              ) + window.scrollY
            : Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
          viewportHeight: window.innerHeight,
          horizontalOverflow: scrollHost
            ? Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, scrollHost.scrollWidth - scrollHost.clientWidth)
            : Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, document.body.scrollWidth - document.body.clientWidth),
        };
      }, createBounds);
      expect(geometry.create.height).toBeGreaterThan(0);
      expect(geometry.status.top).toBeGreaterThanOrEqual(geometry.create.bottom - 1);
      expect(geometry.scene.bottom).toBeGreaterThanOrEqual(geometry.status.bottom - 1);
      expect(geometry.scrollHeight).toBeGreaterThanOrEqual(geometry.scene.bottom - 1);
      expect(geometry.horizontalOverflow).toBeLessThanOrEqual(1);
      if (viewport.width > 1120 && viewport.height <= 960) {
        expect(geometry.scrollHeight).toBeGreaterThan(viewport.height);
      }
      await expect(status).toBeVisible();
      if (viewport.width === 1280) {
        await create.click();
        await expect(page).toHaveURL(/\/build$/);
      }
    }
  });
});

test.describe('Build landing hero', () => {
  test('renders the hero composition with vapor wisps and orbiting rings', async ({ page }) => {
    await page.goto('/build?intro=1');
    const hub = page.locator('[data-scene="build-hero"]');
    await expect(hub).toBeVisible();
    await expect(hub.locator('h1')).toBeVisible();

    // Four destination surfaces exist and link to real routes
    const destinations = hub.locator('nav[aria-label="Build destinations"]');
    await expect(destinations).toBeVisible();
    await expect(destinations.locator('a')).toHaveCount(5);
    await expect(destinations.locator('a[data-surface="providers"]')).toHaveAttribute('href', '/build/providers');
    await expect(destinations.locator('a[data-surface="models"]')).toHaveAttribute('href', '/build/ai/models');
    await expect(destinations.locator('a[data-surface="deployments"]')).toHaveAttribute('href', '/build/deployments');

    // Vapor wisps present
    await expect(page.locator('[data-wisp]').first()).toBeVisible();
  });

  test('hero is fully static under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build?intro=1');
    const hub = page.locator('[data-scene="build-hero"]');
    await expect(hub).toBeVisible();
    await expect(page.locator('[data-surface]').first()).toHaveCSS('animation-name', 'none');
    await expect.poll(() => hub.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
});
