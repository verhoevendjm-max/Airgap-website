import AxeBuilder from '@axe-core/playwright';
import { test, expect, revealAll, ROUTES } from './fixtures';

for (const route of ROUTES) {
  test(`${route} has no serious or critical axe violations (WCAG 2.2 AA)`, async ({ page }, testInfo) => {
    await page.goto(route);
    await revealAll(page);
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    await testInfo.attach('axe-results.json', {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    });
    const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(blocking.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length} nodes)`)).toEqual([]);
  });
}

test('reduced motion: pages render their final state', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/security/');
  await expect(page.locator('section[aria-labelledby="anatomy-title"]')).toHaveClass(/static/);
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Play pairing' })).toHaveCount(0);
  await ctx.close();
});
