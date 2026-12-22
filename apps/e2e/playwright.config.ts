import { defineConfig, devices } from '@playwright/test';

const PORT = 6100;
const STORYBOOK_PORT = 6101;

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
      testIgnore: 'storybook.spec.ts',
      use: devices['Desktop Chrome'],
    })),
    {
      name: 'storybook',
      testMatch: 'storybook.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${STORYBOOK_PORT}` },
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
