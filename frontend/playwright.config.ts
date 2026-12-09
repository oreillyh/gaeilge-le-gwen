import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests (npm run e2e). They use the Chrome installed on this machine
 * (no browser download) and run locally only: the Amplify build has no Chrome
 * or Python backend.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    {
      name: 'phone',
      // A phone-sized viewport on desktop Chrome (Pixel 7 size), learner pages only
      use: { ...devices['Pixel 7'], channel: 'chrome' },
      testIgnore: /admin/,
    },
  ],
  webServer: [
    {
      command: './e2e/start-backend.sh',
      url: 'http://localhost:5002/api/health',
      reuseExistingServer: false,
    },
    {
      // A production build with the admin switched on, pointed at the test backend
      command:
        'VITE_ENABLE_ADMIN=true VITE_API_URL=http://localhost:5002/api npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
