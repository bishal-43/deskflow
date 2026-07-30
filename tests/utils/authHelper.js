/**
 * Authentication helpers for Playwright E2E tests.
 *
 * Two strategies:
 *
 * 1. loginViaUI        — Full browser login through the real login form.
 *                        Slow but tests the real auth flow end-to-end.
 *                        Use for auth-specific test suites.
 *
 * 2. loginViaStorage   — Injects a pre-saved localStorage state (token +
 *                        user fields) directly into the browser context,
 *                        bypassing the login page entirely.
 *                        Fast — use for all non-auth test suites that
 *                        simply need an authenticated session.
 *
 * Storage state files are created once per role via setupSessionState()
 * and cached at tests/fixtures/state/*.json.
 */

import { USERS } from "../fixtures/mockData.js";

/** localStorage keys — must stay in sync with src/constants/auth.js STORAGE_KEYS */
const STORAGE_KEYS = {
  TOKEN: "deskflow_auth_token",
  TOKEN_TYPE: "deskflow_auth_token_type",
  ROLE: "deskflow_auth_role",
  USER_ID: "deskflow_auth_user_id",
  EMAIL: "deskflow_auth_email",
  FULL_NAME: "deskflow_auth_full_name",
};

/**
 * Log in via the real UI login form.
 * Waits for the logout button to confirm a successful authenticated session.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} email
 * @param {string} password
 */
export async function loginViaUI(page, email, password) {
  await page.goto("/login");
  await page.getByLabel("Email Address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForSelector(".header__logout-btn", { state: "visible" });
}

/**
 * Log out via the header logout button.
 * Waits until the URL is back on /login.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function logoutViaUI(page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login");
}

/**
 * Seed an authenticated session directly into localStorage without going
 * through the login form. Faster than loginViaUI for non-auth test suites.
 *
 * Call this in a test's beforeEach or from a global setup file.
 *
 * @param {import('@playwright/test').Page} page
 * @param {{ token: string, tokenType?: string, role: string, userId: string, email: string, fullName: string }} session
 */
export async function seedSession(page, session) {
  await page.goto("/login"); // need a page load to access localStorage
  await page.evaluate(
    ({ keys, session }) => {
      localStorage.setItem(keys.TOKEN, session.token);
      localStorage.setItem(keys.TOKEN_TYPE, session.tokenType ?? "Bearer");
      localStorage.setItem(keys.ROLE, session.role);
      localStorage.setItem(keys.USER_ID, session.userId);
      localStorage.setItem(keys.EMAIL, session.email);
      localStorage.setItem(keys.FULL_NAME, session.fullName);
    },
    { keys: STORAGE_KEYS, session }
  );
}

/**
 * Clear all DeskFlow auth keys from localStorage.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function clearSession(page) {
  await page.evaluate((keys) => {
    Object.values(keys).forEach((key) => localStorage.removeItem(key));
  }, STORAGE_KEYS);
}

/**
 * Create and save a storage state file for a given user role.
 * Run once in global-setup.js; subsequent tests reuse the cached file.
 *
 * @param {import('@playwright/test').Browser} browser
 * @param {"admin" | "agent" | "employee"} role
 * @param {string} savePath - Absolute path to write the .json state file.
 */
export async function setupSessionState(browser, role, savePath) {
  const user = USERS[role];
  const context = await browser.newContext();
  const page = await context.newPage();
  await loginViaUI(page, user.email, user.password);
  await context.storageState({ path: savePath });
  await context.close();
}
