import { test, expect, revealAll, watchErrors, ROUTES } from './fixtures';

const INDEXING = process.env.NEXT_PUBLIC_INDEXING === '1';

for (const route of ROUTES) {
  test.describe(`page ${route}`, () => {
    test('loads cleanly, with metadata and no horizontal overflow', async ({ page }) => {
      const problems = watchErrors(page);
      const res = await page.goto(route, { waitUntil: 'load' });
      expect(res?.status()).toBe(200);
      await revealAll(page);
      await page.waitForTimeout(300);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/AIR\/GAP/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{30,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${route}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      if (!INDEXING) await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('main#main')).toHaveCount(1);

      const overflow = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        vw: document.documentElement.clientWidth,
      }));
      expect(overflow.sw, 'horizontal overflow').toBeLessThanOrEqual(overflow.vw);
      expect(problems).toEqual([]);
    });
  });
}

test('every internal link and in-page anchor resolves', async ({ page, request }) => {
  const links = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const found = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map((a) => a.getAttribute('href')!),
    );
    for (const h of found) {
      expect(h, `placeholder link on ${route}`).not.toBe('#');
      if (h.startsWith('#')) {
        expect(await page.locator(h).count(), `anchor ${h} on ${route}`).toBe(1);
      } else if (h.startsWith('/')) links.add(h.split('#')[0]);
    }
  }
  for (const l of links) {
    const r = await request.get(l);
    expect(r.status(), l).toBe(200);
    expect(l === '/' || l.endsWith('/'), `${l} should end with a slash (trailingSlash export)`).toBe(true);
  }
});

test('unknown URL shows the 404 page', async ({ page }) => {
  const res = await page.goto('/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('robots.txt allows crawling; sitemap only lists pages at launch', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Allow: /');
  expect(robots.includes('Sitemap:')).toBe(INDEXING);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.includes('<loc>')).toBe(INDEXING);
});

test.describe('navigation', () => {
  test('dock marks the current page and "More" opens and closes the sheet', async ({ page }) => {
    await page.goto('/pricing/');
    const dock = page.getByRole('navigation', { name: 'Main' });
    await expect(dock.locator('[aria-current="page"]')).toHaveText(/Access/);
    const more = dock.getByRole('button', { name: 'More' });
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    const sheet = page.getByRole('dialog', { name: 'All pages' });
    await expect(sheet).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(more).toBeFocused();
    await more.click();
    await sheet.getByRole('link', { name: 'Security', exact: true }).click();
    await expect(page).toHaveURL(/\/security\/$/);
    await expect(page.locator('h1')).toHaveText('Security');
  });

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('interactive parts', () => {
  test('home: pairing and sending players step through', async ({ page }) => {
    await page.goto('/');
    const pairing = page.getByRole('list', { name: 'pairing steps' });
    await pairing.scrollIntoViewIfNeeded();
    await pairing.getByRole('button', { name: /Compare/ }).click();
    await expect(page.locator('#pairing-stage')).toContainText('48109');
    await page.getByRole('button', { name: 'Next pairing step' }).click();
    await expect(pairing.locator('[aria-current="step"]')).toContainText('Paired');
    await expect(page.getByRole('button', { name: 'Next pairing step' })).toBeDisabled();

    const send = page.getByRole('list', { name: 'Sending steps' });
    await send.scrollIntoViewIfNeeded();
    await send.getByRole('button', { name: /Read/ }).click();
    await expect(send.locator('[aria-current="step"]')).toContainText('Read');
    await expect(page.getByText(/Vault B decrypts it/)).toBeVisible();
  });

  test('pricing: choosing a pass opens the checkout preview, Pay stays disabled', async ({ page }) => {
    await page.goto('/pricing/');
    await page.getByRole('button', { name: 'Choose' }).first().click();
    const checkout = page.locator('#checkout');
    await expect(checkout).toBeVisible();
    await checkout.getByRole('button', { name: 'Continue to payment' }).click();
    await expect(checkout.getByText('Payment is not available yet')).toBeVisible();
    await expect(checkout.getByRole('button', { name: 'Pay', exact: true })).toBeDisabled();
    await checkout.getByRole('button', { name: 'Close checkout' }).click();
    await expect(checkout).toBeHidden();
  });

  test('demo: keys switch the result', async ({ page }) => {
    await page.goto('/demo/');
    const result = page.locator('[aria-live="polite"]').last();
    await page.getByRole('radio', { name: 'Another key' }).click();
    await expect(result).toContainText('noise');
    await page.getByRole('radio', { name: 'Paired Vault Phone' }).click();
    await expect(page.getByRole('radio', { name: 'Paired Vault Phone' })).toHaveAttribute('aria-checked', 'true');
    await expect(result).toContainText('The message appears');
  });

  test('activate: validates locally and never makes a network request', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.hostname !== '127.0.0.1' || !['GET', 'HEAD'].includes(r.method()))
        external.push(`${r.method()} ${r.url()}`);
    });
    await page.goto('/activate/');
    await page.getByRole('button', { name: 'Activate' }).click();
    await expect(page.locator('#act-code-err')).toContainText('Enter the purchase code');
    await page.fill('#act-code', 'AG-TEST-1234');
    await page.getByRole('tab', { name: 'Paste text' }).click();
    await page.fill('#act-paste', 'AGLR1:abc');
    await page.getByRole('button', { name: 'Activate' }).click();
    await expect(page.locator('form [role="alert"]')).toContainText('activation response');
    await page.fill('#act-paste', 'AGLC1:abc');
    await page.getByRole('button', { name: 'Activate' }).click();
    await expect(page.getByText('Checks passed.')).toBeVisible();
    expect(external).toEqual([]);
  });

  test('security: rail buttons scroll to each layer', async ({ page }) => {
    await page.goto('/security/');
    const rail = page.getByRole('navigation', { name: 'Security layers' });
    await rail.scrollIntoViewIfNeeded();
    await rail.getByRole('button', { name: /Encryption/ }).click();
    await expect(page.locator('section[data-layer]')).toHaveAttribute('data-layer', /^(2|-1)$/, { timeout: 5000 });
    await expect(page.locator('[data-layer-card="2"] h3')).toHaveText('Encryption');
  });
});
