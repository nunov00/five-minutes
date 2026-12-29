import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';

// Preview the clean release build separately from the pagination fixtures.
export default defineConfig({
  testDir: 'tests/release',
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  outputDir: 'test-results/release',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop-chromium', use: devices['Desktop Chrome'] },
    { name: 'mobile-webkit', use: devices['iPhone 15'] },
  ],
  webServer: {
    command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4322',
    url: baseURL,
    reuseExistingServer: false,
  },
});
