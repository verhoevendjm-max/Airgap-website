import { test, expect } from './fixtures';

// Visual regression. Baselines live in tests/visual.spec.ts-snapshots/ and are created or
// updated ONLY with `--update-snapshots` after a human has reviewed the diff (see CLAUDE.md).
// Animated parts (canvases, the hero demo) are masked.
for (const route of ['/', '/pricing/', '/security/']) {
  test(`above the fold ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`fold-${route.replace(/\//g, '') || 'home'}.png`, {
      mask: [page.locator('canvas')],
    });
  });
}
