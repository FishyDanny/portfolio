import { defineConfig, devices } from '@playwright/test';

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  // Every page runs a software-rendered WebGL scene; more than three at once starves the CPU.
  workers: 3,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: externalBaseUrl ?? 'http://localhost:4329',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-360', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
    {
      name: 'no-webgl',
      testMatch: /fallback.spec.ts/,
      use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-3d-apis'] } },
    },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --port 4329',
        url: 'http://localhost:4329',
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
