import { test, expect, revealAll } from './fixtures';

const isLocal = (process.env.BASE_URL ?? 'http://127.0.0.1').startsWith('http://127.0.0.1');

test.describe('homepage smoke', () => {
  test('loads without console errors or failed requests', async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      // Google Fonts are aborted on purpose by the OFFLINE_CDN fixture.
      if (process.env.OFFLINE_CDN && m.text().includes('net::ERR_FAILED')) return;
      errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => {
      // Requests deliberately aborted by the OFFLINE_CDN fixture are not site failures.
      if (process.env.OFFLINE_CDN && /fonts\.g/.test(r.url())) return;
      failed.push(`${r.url()} ${r.failure()?.errorText}`);
    });
    page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url()} HTTP ${r.status()}`));

    const res = await page.goto('/', { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    await revealAll(page);
    expect.soft(errors, 'console errors').toEqual([]);
    expect.soft(failed, 'failed requests').toEqual([]);
  });

  test('has one h1, title, description and lang', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/AirGap/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('html')).toHaveAttribute('lang', /^[a-z]{2}/);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);
    const overflow = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll<HTMLElement>('body *')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.right > vw + 1 && cs.position !== 'fixed';
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80));
      return { scrollWidth: document.documentElement.scrollWidth, vw, offenders };
    });
    expect(overflow.scrollWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.vw);
  });

  test('in-page anchors resolve to an element', async ({ page }) => {
    await page.goto('/');
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        .map((a) => a.getAttribute('href')!)
        .filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
    );
    expect(missing).toEqual([]);
  });

  test('no placeholder links (href="#")', async ({ page }) => {
    await page.goto('/');
    const placeholders = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href="#"]')].map((a) =>
        (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60),
      ),
    );
    expect.soft(placeholders, 'links that go nowhere (e.g. store badges, privacy policy)').toEqual([]);
  });

  test('FAQ accordion toggles aria-expanded', async ({ page }) => {
    await page.goto('/');
    const q = page.locator('.faq-q').first();
    await q.scrollIntoViewIfNeeded();
    await expect(q).toHaveAttribute('aria-expanded', 'false');
    await q.click();
    await expect(q).toHaveAttribute('aria-expanded', 'true');
  });

  test('activation form validates input client-side', async ({ page }) => {
    test.skip(!isLocal, 'never submit forms against preview or production from tests');
    await page.goto('/');
    // Intercept the licensing endpoint so nothing leaves the machine.
    let called = false;
    await page.route('**/v1/activate', (route) => {
      called = true;
      return route.fulfill({ status: 400, json: { error: 'INVALID_OR_ALREADY_REDEEMED' } });
    });
    const toggle = page.locator('#activateToggle');
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click();
    await expect(page.locator('#activationForm')).toBeVisible();
    await page.fill('#purchaseCodeInput', 'TEST-CODE');
    await page.fill('#challengeQrInput', 'not-a-challenge');
    await page.click('#activationSubmit');
    await expect(page.locator('#activationStatus')).toContainText('AGLC1');
    expect(called).toBe(false);

    await page.fill('#challengeQrInput', 'AGLC1:test');
    await page.click('#activationSubmit');
    await expect(page.locator('#activationStatus')).toContainText(/invalid|already/i);
    expect(called).toBe(true);
  });
});

test('every scroll-reveal element becomes visible after scrolling', async ({ page }) => {
  // Regression guard: content injected after the IntersectionObserver is set up
  // (e.g. the security principles grid) used to stay at opacity 0 forever.
  await page.goto('/');
  await revealAll(page);
  await page.waitForTimeout(1500);
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.reveal, .reveal-scale, .reveal-slide-left, .reveal-slide-right')]
      .filter((el) => el.offsetParent !== null && Number(getComputedStyle(el).opacity) < 0.5)
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${el.textContent?.trim().slice(0, 40)}`),
  );
  expect.soft(hidden, 'elements that never fade in').toEqual([]);
});
