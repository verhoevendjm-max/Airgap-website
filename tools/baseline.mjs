// Capture baseline screenshots + axe summary for a URL.
// Usage: node tools/baseline.mjs <url> <outDir>   (OFFLINE_CDN / PW_CHROME_PATH supported)
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const [url = 'http://127.0.0.1:4173/', out = 'docs/baseline/latest'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
const viewports = { desktop: [1440, 900], tablet: [820, 1180], mobile: [390, 844] };
const summary = {};
for (const [name, [width, height]] of Object.entries(viewports)) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: name === 'mobile',
    hasTouch: name !== 'desktop',
  });
  const page = await ctx.newPage();
  if (process.env.OFFLINE_CDN) {
    const local = {
      'gsap.min.js': 'gsap/dist/gsap.min.js',
      'ScrollTrigger.min.js': 'gsap/dist/ScrollTrigger.min.js',
      'qrcode.min.js': 'qrcodejs/qrcode.min.js',
    };
    await page.route('https://cdnjs.cloudflare.com/**', (r) => {
      const f = local[r.request().url().split('/').pop()];
      return f ? r.fulfill({ body: readFileSync(require.resolve(f)), contentType: 'text/javascript' }) : r.abort();
    });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  }
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${name}-fold.png` });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 80));
    }
    scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: true });
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  summary[name] = {
    pageHeight: await page.evaluate(() => document.documentElement.scrollHeight),
    scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
    axe: axe.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      sample: v.nodes
        .slice(0, 4)
        .map((n) => ({ target: n.target.join(' '), msg: n.failureSummary?.split('\n')[1]?.trim() })),
    })),
  };
  await ctx.close();
}
await browser.close();
writeFileSync(
  `${out}/summary.json`,
  JSON.stringify(
    { url, capturedAt: new Date().toISOString(), offlineCdn: !!process.env.OFFLINE_CDN, ...summary },
    null,
    2,
  ),
);
console.log(JSON.stringify(summary, null, 1));
