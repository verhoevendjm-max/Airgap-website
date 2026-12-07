import { test as base, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/**
 * OFFLINE_CDN=1 serves the pinned third-party scripts (gsap 3.12.5, qrcodejs 1.0.0)
 * from node_modules instead of cdnjs, and drops Google Fonts. Use it in sandboxes
 * without internet access. CI runs against the real CDNs.
 */
async function routeCdn(page: Page) {
  if (!process.env.OFFLINE_CDN) return;
  const local: Record<string, string> = {
    'gsap.min.js': require.resolve('gsap/dist/gsap.min.js'),
    'ScrollTrigger.min.js': require.resolve('gsap/dist/ScrollTrigger.min.js'),
    'qrcode.min.js': require.resolve('qrcodejs/qrcode.min.js'),
  };
  await page.route('https://cdnjs.cloudflare.com/**', (route) => {
    const name = route.request().url().split('/').pop() ?? '';
    const file = local[name];
    return file ? route.fulfill({ body: readFileSync(file), contentType: 'text/javascript' }) : route.abort();
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
}

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await routeCdn(page);
    await use(page);
  },
});
export { expect };

/** Scroll through the page so IntersectionObserver-driven reveals run. */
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
