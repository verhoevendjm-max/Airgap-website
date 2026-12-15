import { test, expect, type Page } from '@playwright/test';

export { test, expect };

/** Every route of the static export (web/out). Keep in sync with web/src/lib/site.ts. */
export const ROUTES = [
  '/',
  '/technology/',
  '/get-started/',
  '/demo/',
  '/use-cases/',
  '/download/',
  '/pricing/',
  '/activate/',
  '/help/',
  '/security/',
  '/security/threat-model/',
  '/trust/',
  '/trust/disclosure/',
  '/trust/changelog/',
  '/trust/status/',
  '/legal/',
];

/** Scroll through the page so IntersectionObserver- and scroll-driven parts run. */
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

/** Collects console errors, page errors and failed or 4xx/5xx requests. */
export function watchErrors(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()}: ${r.url()}`));
  return problems;
}
