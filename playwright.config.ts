import { defineConfig, devices } from '@playwright/test';
import { impact } from './tests/e2e/support/impact';

const PORT = 4321;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isCI = Boolean(process.env.CI);

/**
 * Browser journeys run against the built production output served by
 * `astro preview` (never `astro dev`). Run `npm run build` first.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: impact.chromium,
  fullyParallel: true,
  workers: isCI ? 2 : undefined,
  forbidOnly: isCI,
  // Failures should be investigated, not retried away.
  retries: 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: process.env.PW_TRACE === '1' ? 'retain-on-failure' : 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      testIgnore: '**/m6-integration-webkit.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // iPhone-class viewport, touch, pixel ratio and user agent, emulated in
      // Chromium. This does not exercise the WebKit engine.
      name: 'mobile-iphone',
      testIgnore: '**/m6-integration-webkit.spec.ts',
      // Tagged scenarios already cover desktop Chromium and mobile WebKit.
      // Untagged journeys (including Chromium touch gestures) still run here.
      grepInvert: /@desktop-webkit\b/,
      use: { ...devices['iPhone 15'], browserName: 'chromium' },
    },
    {
      // Focused engine coverage for the M6 journeys most exposed to Safari
      // differences. A headless WebKit build is evidence, not a substitute
      // for the physical-iPhone gate recorded in the M6.4 checklist.
      name: 'mobile-webkit',
      testMatch: impact.webkit,
      use: { ...devices['iPhone 15'], browserName: 'webkit' },
    },
  ],
  webServer: {
    env: { FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE: '5' },
    command: `npm run preview -- --ignore-lock --host 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
