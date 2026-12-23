import { defineConfig } from '@playwright/test';

// Uses the Google Chrome already on this computer, against the finished build in dist/.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  use: { baseURL: 'http://localhost:4329', channel: 'chrome', viewport: { width: 1440, height: 860 } },
  webServer: { command: 'node tests/server.js', url: 'http://localhost:4329', reuseExistingServer: false },
});
