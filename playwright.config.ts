import { defineConfig, devices } from '@playwright/test';

// Tests run against the static export: build first with `npm run build` (writes web/out).
// BASE_URL: defaults to the local static server. Point it at a preview deploy
// or production only for read-only checks (no form submissions run there).
const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const isLocal = baseURL.startsWith('http://127.0.0.1');
// Optional: use an installed Chrome when Playwright browsers cannot be downloaded.
const executablePath = process.env.PW_CHROME_PATH || undefined;
const chromiumLaunch = executablePath ? { launchOptions: { executablePath } } : {};

export default defineConfig({
  testDir: './tests',
  // Visual baselines are opt-in (VISUAL=1) until a human has approved the first set.
  testIgnore: process.env.VISUAL ? [] : ['**/visual.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  expect: {
    // Visual baselines are never auto-updated; review diffs, then run with --update-snapshots deliberately.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...chromiumLaunch } },
    { name: 'tablet-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true, ...chromiumLaunch } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'], ...chromiumLaunch } },
    ...(process.env.CROSS_BROWSER
      ? [
          { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'mobile-webkit', use: { ...devices['iPhone 15'] } },
        ]
      : []),
  ],
  webServer: isLocal
    ? { command: 'node tools/serve.mjs web/out', url: baseURL, reuseExistingServer: !process.env.CI, timeout: 30_000 }
    : undefined,
});
