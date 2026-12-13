import { defineConfig, devices } from '@playwright/test';

// Default: build + preview on :4400. Set BASE_URL to test an already-running server (e.g. a dev server).
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4400';

export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 10_000 }, // payment steps simulate gateway latency; 5s flakes under parallel load
  fullyParallel: true,
  workers: process.env.WORKERS ? +process.env.WORKERS : 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: BASE_URL, trace: 'retain-on-failure' },
  webServer: process.env.BASE_URL ? undefined : { command: 'npm run build && npm run preview -- --host 127.0.0.1', url: 'http://127.0.0.1:4400', reuseExistingServer: true, timeout: 180_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
