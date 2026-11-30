import { defineConfig, devices } from '@playwright/test'

const port = 4173

/**
 * End-to-end tests against the production build served by `vite preview` (workerd + static assets
 * with the SPA fallback, as on Cloudflare). Run `pnpm build` first.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    // Primary target (D-016, D-044): WebKit with an iPhone viewport.
    { name: 'webkit-iphone', use: { ...devices['iPhone 16'] } },
    // Desktop layout for the public demo, viewed by recruiters on computers (D-017).
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `pnpm preview --port ${port} --strictPort`,
    url: `http://localhost:${port}/api/spike/status`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
