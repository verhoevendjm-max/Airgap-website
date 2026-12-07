import { test, expect, revealAll } from './fixtures';

// Visual regression. Baselines live in tests/visual.spec.ts-snapshots/ and are
// created/updated ONLY with `npx playwright test tests/visual.spec.ts --update-snapshots`
// after a human has reviewed the diff in the HTML report.
test('homepage above the fold', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('home-fold.png', {
    mask: [page.locator('#particles'), page.locator('canvas')],
  });
});

test('homepage full page', async ({ page }) => {
  await page.goto('/');
  await revealAll(page);
  await page.waitForTimeout(1200);
  await expect(page).toHaveScreenshot('home-full.png', {
    fullPage: true,
    mask: [page.locator('#particles'), page.locator('canvas')],
    maxDiffPixelRatio: 0.02,
  });
});
