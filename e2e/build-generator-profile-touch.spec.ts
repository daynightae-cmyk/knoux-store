import { test, expect } from "@playwright/test";
import { intelligenceFixture } from "./fixtures/build-generator";

/**
 * Regression: generation-profile selector on the Build composer (R3 shell).
 *
 * R3 exposes the IntelligenceStrip with a native <select> for profile/effort.
 * The select is a single 44px+ touch target. These tests verify the selector
 * is reachable by pointer, has adequate size, and correctly changes state.
 */
const viewports = [
  [390, 844],
  [430, 932],
] as const;

for (const [width, height] of viewports) {
  test(`generation profile selector is a real pointer target at ${width}x${height}`, async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "desktop",
      "This test supplies its own exact viewports.",
    );
    await page.setViewportSize({ width, height });
    await intelligenceFixture(page);
    await page.goto("/build");

    // R3 keeps the assistant in a drawer. Open the real launcher, then use
    // the profile selector that feeds the shared generation request state.
    await page.getByRole("tab", { name: "Assistant", exact: true }).click();
    await page.getByRole("button", { name: /KNOuX Assistant/ }).click();
    const assistant = page.getByRole("dialog", { name: "KNOuX Assistant" });
    await expect(assistant).toBeVisible();
    const profileSelect = assistant.locator('select[aria-label="PROFILE / EFFORT"]');
    await expect(profileSelect).toBeVisible();

    // Verify the select is a 44px+ touch target
    const box = await profileSelect.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);

    // The native select is the topmost element at its center
    const topmost = await profileSelect.evaluate((element) => {
      const r = element.getBoundingClientRect();
      const top = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      return top?.tagName;
    });
    expect(topmost).toBe("SELECT");

    // Change the profile via the select and verify state updates
    for (const profile of ["FAST", "BALANCED", "DEEP", "MAX"]) {
      await profileSelect.selectOption(profile);
      await expect(profileSelect).toHaveValue(profile);
    }

    // Keyboard navigation still works from a deterministic first option.
    await profileSelect.selectOption("FAST");
    await profileSelect.focus();
    await page.keyboard.press("ArrowDown");
    await expect(profileSelect).toHaveValue("BALANCED");
  });
}
