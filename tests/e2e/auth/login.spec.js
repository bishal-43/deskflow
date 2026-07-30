/**
 * Authentication — Login & Logout
 *
 * Tests the full auth flow using the real UI form.
 * Covers: Login.jsx, AuthProvider.jsx, authService.js
 */
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage.js";
import { DashboardPage } from "../../pages/DashboardPage.js";
import { USERS, DASHBOARD_BY_ROLE } from "../../fixtures/mockData.js";

test.describe("Authentication — Login / Logout", () => {
  let loginPage;
  let dashboard;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboard = new DashboardPage(page);
    await loginPage.goto();
  });

  test("login page renders correctly", async ({ page }) => {
    await loginPage.title.waitFor({ state: "visible" });
    await expect(loginPage.title).toHaveText("DeskFlow");
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect(loginPage.submitButton).toBeEnabled();
  });

  test("admin login redirects to SLA & Routing page", async ({ page }) => {
    const { email, password, name } = USERS.admin;
    await loginPage.loginAndWaitForDashboard(email, password);
    await expect(page).toHaveURL(DASHBOARD_BY_ROLE.admin);
    await dashboard.assertAuthenticated(name);
    await dashboard.assertRoleBadge("Admin");
  });

  test("agent login redirects to Team Queue page", async ({ page }) => {
    const { email, password, name } = USERS.agent;
    await loginPage.loginAndWaitForDashboard(email, password);
    await expect(page).toHaveURL(DASHBOARD_BY_ROLE.agent);
    await dashboard.assertAuthenticated(name);
    await dashboard.assertRoleBadge("Agent");
  });

  test("employee login redirects to My Tickets dashboard", async ({ page }) => {
    const { email, password, name } = USERS.employee;
    await loginPage.loginAndWaitForDashboard(email, password);
    await expect(page).toHaveURL(DASHBOARD_BY_ROLE.employee);
    await dashboard.assertAuthenticated(name);
    await dashboard.assertRoleBadge("Employee");
  });

  test("invalid credentials show error banner", async () => {
    await loginPage.login("notauser@deskflow.com", "wrongpassword");
    await loginPage.errorBanner.waitFor({ state: "visible" });
    await expect(loginPage.errorBanner).toBeVisible();
  });

  test("empty email shows field validation error", async () => {
    await loginPage.passwordInput.fill("somepassword");
    await loginPage.submitButton.click();
    await loginPage.errorBanner.waitFor({ state: "visible" });
    await expect(loginPage.errorBanner).toContainText("Email is required");
  });

  test("invalid email format shows validation error", async () => {
    await loginPage.emailInput.fill("notanemail");
    await loginPage.passwordInput.fill("somepassword");
    await loginPage.submitButton.click();
    await loginPage.errorBanner.waitFor({ state: "visible" });
    await expect(loginPage.errorBanner).toContainText("valid email");
  });

  test("short password shows validation error", async () => {
    await loginPage.emailInput.fill(USERS.employee.email);
    await loginPage.passwordInput.fill("abc");
    await loginPage.submitButton.click();
    await loginPage.errorBanner.waitFor({ state: "visible" });
    await expect(loginPage.errorBanner).toContainText("6 characters");
  });

  test("logout clears session and redirects to login", async ({ page }) => {
    await loginPage.loginAndWaitForDashboard(USERS.agent.email, USERS.agent.password);
    await dashboard.logout();
    await expect(page).toHaveURL(/\/login/);
    // localStorage should be cleared — navigating to a protected route redirects back
    await page.goto("/agent/team-queue");
    await expect(page).toHaveURL(/\/login/);
  });

  test("already-authenticated user visiting /login is redirected to dashboard", async ({ page }) => {
    // Login first
    await loginPage.loginAndWaitForDashboard(USERS.agent.email, USERS.agent.password);
    // Now try to visit /login again
    await page.goto("/login");
    // Should be immediately redirected away
    await expect(page).not.toHaveURL(/\/login/);
  });
});
