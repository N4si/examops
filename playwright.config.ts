import { defineConfig, devices } from "@playwright/test"

// E2E tests run against the local dev server and the local Docker database
// (Postgres on localhost:5433), never production. DATABASE_URL is passed
// explicitly so `next dev` never falls back to .env.local.
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3100"

// Use the installed Google Chrome rather than downloading Playwright's bundled
// Chromium (the cached build doesn't match this Playwright version).
const chrome = { channel: "chrome" as const }

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npx next dev -p 3100",
    env: { DATABASE_URL: "postgresql://examops:examops@localhost:5433/examops" },
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"], ...chrome, viewport: { width: 1280, height: 800 } },
    },
    {
      // Smoke tests at phone width for the home page and catalog.
      name: "mobile-chromium",
      testMatch: ["**/home.spec.ts", "**/catalog.spec.ts"],
      use: {
        ...devices["Desktop Chrome"],
        ...chrome,
        viewport: { width: 390, height: 844 },
        isMobile: false,
        hasTouch: true,
      },
    },
  ],
})
