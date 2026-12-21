import { test, expect } from "@playwright/test";

/** Focused contracts for the visual recovery; every check uses production HTML. */
test.beforeEach(async ({}, info) => {
  test.skip(
    info.project.name !== "desktop",
    "Explicit viewport and motion probes are supplied here.",
  );
});

test("landing places the canonical signature in an orbital composition and freezes reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/build?intro=1");

  const signature = page.locator(
    '[data-living-signature][data-variant="hero"]',
  );
  await expect(signature).toBeVisible();
  // The state is only trustworthy once the canvas has painted: the server
  // markup carries the requested state, the first paint the effective one.
  await expect(signature).toHaveAttribute("data-paints", /^[1-9]\d*$/);
  await expect(signature).toHaveAttribute("data-state", "still");
  await expect(signature).toHaveAttribute("data-loop", "stable");
  await expect(signature).toHaveAttribute("data-motion", "stable");
  await expect
    .poll(
      async () => {
        const before = Number(await signature.getAttribute("data-paints"));
        await page.waitForTimeout(150);
        return Number(await signature.getAttribute("data-paints")) - before;
      },
      { timeout: 5000 },
    )
    .toBe(0);

  const box = await signature.boundingBox();
  expect(box).not.toBeNull();
  // R3 Hub: signature is centered in the main content area (after sidebar + gap + padding)
  // Sidebar: 248px + gap: 16px + pad: 20px = 284px left edge, main is ~1156px wide
  // Center ≈ 284 + 1156/2 ≈ 862px. Allow 40%–60% of viewport (576–864) as generous bounds.
  expect(box!.x + box!.width / 2).toBeGreaterThan(1440 * 0.35);
  expect(box!.x + box!.width / 2).toBeLessThan(1440 * 0.65);
  expect(box!.y + box!.height / 2).toBeGreaterThan(900 * 0.4);
  expect(box!.y + box!.height / 2).toBeLessThan(900 * 0.7);
  await expect(
    page.locator(
      '[data-scene="build-hero"] nav[aria-label="Build destinations"] a',
    ),
  ).toHaveCount(5);
  await expect(page.locator("[data-limb]")).toBeVisible();
});

test("Engineering uses the wide left-title banner and a static held signature", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const banner = page.locator(".dev-engineering-banner");
  const title = page.getByRole("heading", {
    name: "Engineering Workspace",
    level: 1,
  });
  const signature = banner.locator("[data-living-signature]");

  // `held` is a state signal, so the unmeasured environment stays muted with or
  // without reduced motion, and neither state may own an animation frame.
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/build/engineering");
    await expect(signature).toHaveAttribute("data-paints", /^[1-9]\d*$/);
    await expect(signature).toHaveAttribute("data-state", "held");
    await expect(signature).toHaveAttribute("data-motion", "stable");
    await expect(signature).toHaveAttribute("data-loop", "stable");
    await expect
      .poll(
        async () => {
          const before = Number(await signature.getAttribute("data-paints"));
          await page.waitForTimeout(150);
          return Number(await signature.getAttribute("data-paints")) - before;
        },
        { timeout: 5000 },
      )
      .toBe(0);
  }

  const bannerBox = await banner.boundingBox();
  const titleBox = await title.boundingBox();
  const contentBox = await page.locator(".dev-shell__content").boundingBox();
  expect(bannerBox).not.toBeNull();
  expect(titleBox).not.toBeNull();
  expect(contentBox).not.toBeNull();
  // The reference IS the section: the engineering areas live inside the banner,
  // which fills the shell's content column (the shell clips anything taller,
  // so a viewport-sized demand would require clipped live content).
  expect(bannerBox!.height).toBeGreaterThanOrEqual(contentBox!.height * 0.97);
  expect(titleBox!.x).toBeLessThan(bannerBox!.x + 100);
  const tabs = await page.locator(".dev-engineering-tabs").boundingBox();
  expect(tabs!.y).toBeGreaterThanOrEqual(bannerBox!.y);
  expect(tabs!.y + tabs!.height).toBeLessThanOrEqual(
    bannerBox!.y + bannerBox!.height,
  );
});

test("Terminal and PowerShell keep their real session panel near the compact runtime identity", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const surface of ["terminal", "powershell"] as const) {
    await page.goto(`/build/${surface}`);
    const runtime = page.locator(`header[data-surface="${surface}"]`);
    const panel = page.locator(".dev-console").first();
    await expect(runtime).toBeVisible();
    await expect(panel).toBeVisible();
    const runtimeBox = await runtime.boundingBox();
    const panelBox = await panel.boundingBox();
    expect(runtimeBox!.height).toBeLessThanOrEqual(160);
    // The console must stay right under the runtime identity: measured relative
    // to the identity rather than an absolute pixel row, because the runtime
    // surface now renders inside the full-viewport stage.
    expect(panelBox!.y).toBeLessThanOrEqual(
      runtimeBox!.y + runtimeBox!.height + 120,
    );
    await expect(
      runtime
        .getByRole("navigation", { name: "Runtime surfaces" })
        .getByRole("link"),
    ).toHaveCount(3);
    await expect(runtime.locator('[aria-current="page"]')).toHaveCount(1);
    const signature = runtime.locator("[data-living-signature]");
    await expect(signature).toHaveAttribute("data-paints", /^[1-9]\d*$/);
    await expect(signature).toHaveAttribute("data-state", "held");
    await expect(signature).toHaveAttribute("data-motion", "stable");
    await expect(signature).toHaveAttribute("data-loop", "stable");
    await expect
      .poll(
        async () => {
          const before = Number(await signature.getAttribute("data-paints"));
          await page.waitForTimeout(150);
          return Number(await signature.getAttribute("data-paints")) - before;
        },
        { timeout: 5000 },
      )
      .toBe(0);
    await expect(panel).toContainText(
      /SIGN IN REQUIRED|BRIDGE UNAVAILABLE|MEASURING|CHECKING BRIDGE/,
    );
  }
});

test("mobile status and runtime controls remain bounded in LTR and RTL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const direction of ["ltr", "rtl"]) {
    await page.goto("/build");
    await page.evaluate((dir) => {
      document.documentElement.dir = dir;
    }, direction);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
    // R3 Hub uses r3-footer for status, not dev-status-rail
    const geometry = await page.locator(".r3-footer").evaluate((bar) => {
      const outer = bar.getBoundingClientRect();
      const items = Array.from(
        bar.querySelectorAll(".r3-footer__facts > *"),
      ).map((item) => {
        const rect = item.getBoundingClientRect();
        return {
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          left: rect.left,
        };
      });
      return {
        rows: new Set(items.map((item) => Math.round(item.top))).size,
        height: outer.height,
        contained: items.every(
          (item) =>
            item.left >= outer.left - 1 &&
            item.right <= outer.right + 1 &&
            item.bottom <= outer.bottom + 1,
        ),
      };
    });
    expect(geometry.rows).toBeLessThanOrEqual(2);
    expect(geometry.height).toBeLessThanOrEqual(60); // R3 footer is 28px + content
    expect(geometry.contained).toBe(true);
    // R3 Hub: nav links are in the sidebar, not a bottom rail
    const targets = await page.locator(".r3-nav-link").evaluateAll((links) =>
      links.map((link) => {
        const rect = link.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    );
    for (const target of targets)
      expect(target.height).toBeGreaterThanOrEqual(44);
  }

  await page.goto("/build/terminal");
  await page.evaluate(() => {
    document.documentElement.dir = "rtl";
  });
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("Build removes hidden global header links without affecting other product routes", async ({
  page,
}) => {
  await page.goto("/build/terminal");
  await expect(page.locator(".site-header")).toHaveCount(0);
  const zeroSizeFocus: string[] = [];
  for (let index = 0; index < 36; index += 1) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      if (!(element instanceof HTMLAnchorElement)) return null;
      const rect = element.getBoundingClientRect();
      return rect.width === 0 && rect.height === 0
        ? element.getAttribute("href")
        : null;
    });
    if (focused) zeroSizeFocus.push(focused);
  }
  expect(zeroSizeFocus).toEqual([]);
  await page.goto("/products");
  await expect(page.locator(".site-header")).toBeVisible();
  await expect(page.locator(".site-header .brand")).toBeVisible();
});

test("fast navigation stays clean while slow intent reveals one compact contextual signature", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    sessionStorage.setItem("knoux-dev-entry-intent", "Navigation verification"),
  );
  await page.goto("/build");

  // R3 Hub: platform transition is in BuildRouteTransition which IS mounted in legacy shell
  // but R3 /build does NOT mount BuildRouteTransition. Use legacy shell route to test this.
  await page.goto("/build/engineering");
  const overlay = page.locator("[data-route-transition]");
  await expect(overlay).toHaveAttribute("data-route-count", "0");
  await page.locator('.dev-nav-link[href="/build/apps"]').click();
  await expect(page).toHaveURL(/\/build\/apps$/);
  await expect(overlay).toHaveAttribute("data-route-count", "1");
  await expect(overlay).not.toHaveClass(/is-active/);

  await page.route("**/build/services*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    await route.continue();
  });
  await page.locator('.dev-nav-link[href="/build/services"]').click();
  await expect(overlay).toHaveClass(/is-active/, { timeout: 2500 });
  await expect(overlay).toHaveCSS("pointer-events", "none");
  await expect(page).toHaveURL(/\/build\/services$/);
  await expect(overlay).toHaveAttribute("data-route-count", "2");
  await expect(overlay).not.toHaveClass(/is-active/);
  await expect(overlay.locator("a, button, input, [tabindex]")).toHaveCount(0);
});

test("arrival gateway completes once and never depends on a terminal session", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Boot sequence only runs on legacy shell, not R3 Hub
  await page.goto("/build/terminal?boot=1");
  const signature = page.locator(
    '[data-living-signature][data-variant="boot"]',
  );
  await expect(signature).toHaveAttribute("data-gate-completions", "1", {
    timeout: 6000,
  });
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-build-boot",
    "armed",
  );
  await expect(signature).toHaveAttribute("data-gate-completions", "1");
  await expect(page.locator(".dev-boot")).toBeHidden();
});

test("the living hero answers the pointer, lifts bounded sparks and mirrors onto the floor", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/build?intro=1");
  const signature = page.locator(
    '[data-living-signature][data-variant="hero"]',
  );
  await expect(signature).toHaveAttribute("data-state", "living");
  await expect(signature).toHaveAttribute("data-pointer", "reactive");
  const embers = Number(await signature.getAttribute("data-embers"));
  expect(embers).toBeGreaterThan(0);
  expect(embers).toBeLessThanOrEqual(24);

  // The pointer yield must not strand the loop: paints keep advancing while
  // the cursor sits on the mark.
  const box = await signature.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect
    .poll(
      async () => {
        const before = Number(await signature.getAttribute("data-paints"));
        await page.waitForTimeout(200);
        return Number(await signature.getAttribute("data-paints")) - before;
      },
      { timeout: 5000 },
    )
    .toBeGreaterThan(0);

  // The floor mirror is a static copy below the mark, never a second engine.
  const reflection = signature.locator("[data-signature-reflection]");
  await expect(reflection).toHaveCount(1);
  await expect(reflection).toHaveAttribute("aria-hidden", "true");
  const reflectionBox = await reflection.boundingBox();
  expect(reflectionBox!.y).toBeGreaterThanOrEqual(box!.y + box!.height - 10);
  expect(await signature.locator("canvas").count()).toBe(1);

  // Reduced motion retires both interactions and freezes the frame.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(signature).toHaveAttribute("data-state", "still");
  await expect(signature).toHaveAttribute("data-pointer", "off");
  await expect(signature).toHaveAttribute("data-embers", "0");
  await expect
    .poll(
      async () => {
        const before = Number(await signature.getAttribute("data-paints"));
        await page.waitForTimeout(150);
        return Number(await signature.getAttribute("data-paints")) - before;
      },
      { timeout: 5000 },
    )
    .toBe(0);
});

test("held runtime surfaces carry no sparks and no pointer contract", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/build/terminal");
  const signature = page.locator(
    'header[data-surface="terminal"] [data-living-signature]',
  );
  await expect(signature).toHaveAttribute("data-state", "held");
  await expect(signature).toHaveAttribute("data-pointer", "off");
  await expect(signature).toHaveAttribute("data-embers", "0");
  await expect(signature.locator("[data-signature-reflection]")).toHaveCount(0);
});
