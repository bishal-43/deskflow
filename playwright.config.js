import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E Configuration — DeskFlow Frontend
 * See https://playwright.dev/docs/test-configuration
 *
 * Design decisions:
 * - Local runs use Chromium only for speed. Full browser matrix runs on CI.
 * - Global action timeout (10s) and expect timeout (8s) are raised above
 *   Playwright defaults to account for real Spring Boot + ML service latency.
 * - webServer block starts the Vite dev server automatically if it is not
 *   already running, so tests never fail with a confusing "connection refused"
 *   error when the server is down.
 * - Reporters: list (real-time console output) + html (post-run report).
 *   On CI the html reporter is suppressed to avoid opening a browser tab.
 */
export default defineConfig({
  testDir: "./tests/e2e",

  /* Global per-test timeout — covers the full test body (default: 30 000) */
  timeout: 30_000,

  /* Assertion polling timeout — raised for real network calls (default: 5 000) */
  expect: {
    timeout: 8_000,
  },

  /* Run test files in parallel */
  fullyParallel: true,

  /* Prevent accidental test.only being committed */
  forbidOnly: !!process.env.CI,

  /* Retry flaky tests on CI; never locally so failures are obvious */
  retries: process.env.CI ? 2 : 0,

  /* Single worker on CI to avoid DB/state contention; auto locally */
  workers: process.env.CI ? 1 : undefined,

  /* Console reporter for live feedback + HTML report for review */
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "on-failure" }]],

  /* ------------------------------------------------------------------ */
  /* Shared options for every project                                     */
  /* ------------------------------------------------------------------ */
  use: {
    /* Base URL — override with PLAYWRIGHT_TEST_BASE_URL in CI */
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:5173",

    /* Per-action timeout (clicks, fills, navigations) */
    actionTimeout: 10_000,

    /* Navigation timeout (page.goto, page.waitForURL) */
    navigationTimeout: 15_000,

    /* Collect trace on first retry for post-mortem debugging */
    trace: "on-first-retry",

    /* Screenshot only on failure — keeps artifact storage lean */
    screenshot: "only-on-failure",

    /* Video only on failure */
    video: "retain-on-failure",
  },

  /* ------------------------------------------------------------------ */
  /* Auto-start Vite dev server if not already running                   */
  /* ------------------------------------------------------------------ */
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    /* Re-use an already-running server (e.g. during active development) */
    reuseExistingServer: !process.env.CI,
    /* Give Vite up to 30s to start before failing the test run */
    timeout: 30_000,
    stdout: "pipe",
    stderr: "pipe",
  },

  /* ------------------------------------------------------------------ */
  /* Browser projects                                                     */
  /*                                                                      */
  /* Local: Chromium only — fast feedback loop.                          */
  /* CI:    Full matrix — Chromium, Firefox, WebKit, Mobile Chrome.      */
  /* Mobile Safari omitted: no significant code path differences vs      */
  /* Mobile Chrome for this React SPA.                                   */
  /* ------------------------------------------------------------------ */
  projects: process.env.CI
    ? [
        {
          name: "chromium",
          use: { ...devices["Desktop Chrome"] },
        },
        {
          name: "firefox",
          use: { ...devices["Desktop Firefox"] },
        },
        {
          name: "webkit",
          use: { ...devices["Desktop Safari"] },
        },
        {
          name: "Mobile Chrome",
          use: { ...devices["Pixel 5"] },
        },
      ]
    : [
        {
          name: "chromium",
          use: { ...devices["Desktop Chrome"] },
        },
      ],
});
