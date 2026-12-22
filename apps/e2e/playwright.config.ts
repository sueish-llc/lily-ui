import { defineConfig, devices } from '@playwright/test';

const PORT = 6100;
const STORYBOOK_PORT = 6101;

/** The browser to test in. CI runs all three at the same time. */
const BROWSERS = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  // Two device pixels per CSS pixel are too slow without a graphics card.
  webkit: { ...devices['Desktop Safari'], deviceScaleFactor: 1 },
};
const browser = BROWSERS[(process.env.BROWSER ?? 'chromium') as keyof typeof BROWSERS];
if (!browser) throw new Error(`BROWSER must be one of: ${Object.keys(BROWSERS).join(', ')}`);

/**
 * One project per package: the same tests run against the same UI in each.
 * The `storybook` project checks the built Storybook instead.
 */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    ...['react', 'vue', 'web-components'].map((name) => ({
      name,
      testIgnore: ['parity.spec.ts', 'storybook.spec.ts'],
      use: browser,
    })),
    {
      name: 'parity',
      testMatch: 'parity.spec.ts',
      // React's pictures, written by the test itself.
      snapshotPathTemplate: 'test-results/parity-react/{arg}{ext}',
      // The browser now and then takes a picture a moment too early. A real
      // difference is there every time.
      retries: 2,
      use: browser,
    },
    {
      name: 'storybook',
      testMatch: 'storybook.spec.ts',
      use: { ...browser, baseURL: `http://localhost:${STORYBOOK_PORT}` },
    },
  ],
  webServer: [
    {
      command: 'pnpm run build && pnpm run serve',
      port: PORT,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm run serve:storybook',
      port: STORYBOOK_PORT,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
