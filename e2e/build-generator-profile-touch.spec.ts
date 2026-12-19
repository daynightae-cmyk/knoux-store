import { test, expect } from '@playwright/test';
import { intelligenceFixture, openAssistantDrawer } from './fixtures/build-generator';

/**
 * Regression: generation-profile radios on the Build composer.
 *
 * At 390x844 the profile radios were unreachable by pointer. The control is a
 * native `<input type="radio">` visually hidden at 1x1px inside its `<label>`,
 * and the label's own `<span>` — a later sibling, so painted on top — received
 * the click. Playwright reported it plainly:
 *
 *   <span>FAST</span> intercepts pointer events
 *
 * The fix stretches the transparent input across the whole 44x44 label and
 * lifts it above the span, so the label is one native, keyboard-accessible
 * target. These tests click the way a person does and assert both the outcome
 * (the profile is selected) and the mechanism (the input is the topmost element
 * at the label's centre). They fail on the old 1x1px control at 390x844.
 */
const viewports = [[390, 844], [430, 932]] as const;

for (const [width, height] of viewports) {
  test(`generation profile labels are real pointer targets at ${width}x${height}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'This test supplies its own exact viewports.');
    await page.setViewportSize({ width, height });
    await intelligenceFixture(page);
    await page.goto('/build'); await openAssistantDrawer(page);
    await page.getByRole('group', { name: 'KNOUX build mode' }).locator('[data-mode="STANDARD"]').click();
    await page.getByRole('button', { name: /^Choose model/ }).click();
    const search = page.getByRole('combobox', { name: 'Search model or provider' });
    await search.fill('gemini');
    await search.press('ArrowDown');
    await search.press('Enter');
    await expect(page.getByRole('button', { name: /^Choose model/ })).toHaveAccessibleName(/gemini \/ Thinking/);

    for (const profile of ['FAST', 'BALANCED', 'DEEP', 'MAX']) {
      const radio = page.getByRole('radio', { name: profile, exact: true });
      const label = radio.locator('..');
      await label.scrollIntoViewIfNeeded();

      // The label is a single 44x44+ touch target.
      const box = await label.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);

      // The native input — not its sibling span — is what a pointer meets at the
      // centre of the label. This is the exact regression the 1x1px input caused.
      const topmost = await label.evaluate((element) => {
        const r = element.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return top?.tagName;
      });
      expect(topmost).toBe('INPUT');

      // Clicking the label selects the profile: the real user gesture.
      await label.click();
      await expect(radio).toBeChecked();

      // Clicking the radio element itself also selects it.
      await page.getByRole('radio', { name: 'BALANCED', exact: true }).check();
      await radio.check();
      await expect(radio).toBeChecked();
    }

    // Keyboard navigation still moves and selects through the group.
    await page.getByRole('radio', { name: 'FAST', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'BALANCED', exact: true })).toBeChecked();
  });
}
