import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173',
    port: 4173,
    reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: 'Desktop 1920', use: { viewport: { width: 1920, height: 1080 } } },
    { name: 'iPhone', use: { ...devices['iPhone 13'] } },
    { name: 'Android Small', use: { viewport: { width: 360, height: 640 }, hasTouch: true } },
    { name: 'iPad', use: { ...devices['iPad (gen 7)'] } }
  ]
});
