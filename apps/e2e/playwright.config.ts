import { defineConfig, devices } from '@playwright/test';

const PORT = 6100;

/** One project per package: the same tests run against the same UI in each. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: ['react', 'vue', 'web-components'].map((name) => ({
    name,
    use: devices['Desktop Chrome'],
  })),
  webServer: {
    command: 'pnpm run build && pnpm run serve',
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
});
