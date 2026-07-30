/**
 * Role-based Navigation & Protected Routes
 *
 * Tests route guards, role-filtered sidebar navigation, and
 * cross-role redirect behaviour.
 * Covers: AppRoutes.jsx, ProtectedRoute.jsx, Sidebar.jsx
 */
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage.js";
import { DashboardPage } from "../../pages/DashboardPage.js";
import { USERS, ROUTES, SIDEBAR_LINKS_BY_ROLE } from "../../fixtures/mockData.js";

test.describe("Role-based Navigation & Protected Routes", () => {

  // ── Unauthenticated access ──────────────────────────────────────────

  test.describe("Unauthenticated access", () => {
    test("visiting a protected route redirects to /login", async ({ page }) => {
      await page.goto("/agent/team-queue");
      await expect(page).toHaveURL(/\/login/);
    });

    test("visiting root / redirects to /login when not authenticated", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/login/);
    });

    test("unknown route shows 404 page without login requirement", async ({ page }) => {
      await page.goto("/this-does-not-exist");
      await expect(page.getByText(/not found/i)).toBeVisible();
    });
  });

  // ── Employee navigation ─────────────────────────────────────────────

  test.describe("Employee role", () => {
    test.beforeEach(async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.loginAndWaitForDashboard(USERS.employee.email, USERS.employee.password);
    });

    test("sidebar shows only employee nav links", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.assertSidebarLinks(SIDEBAR_LINKS_BY_ROLE.employee);
      // Agent and admin links must not appear
      await dashboard.assertSidebarLinkAbsent("Team Queue");
      await dashboard.assertSidebarLinkAbsent("SLA & Routing");
    });

    test("employee accessing /admin/settings is redirected to employee dashboard", async ({ page }) => {
      await page.goto("/admin/settings/sla-routing");
      await expect(page).toHaveURL(/\/employee\/dashboard/);
    });

    test("employee accessing /agent/team-queue is redirected to employee dashboard", async ({ page }) => {
      await page.goto("/agent/team-queue");
      await expect(page).toHaveURL(/\/employee\/dashboard/);
    });

    test("/tickets/new redirects to /tickets (submission form)", async ({ page }) => {
      await page.goto("/tickets/new");
      await expect(page).toHaveURL(/\/tickets$/);
    });
  });

  // ── Agent navigation ────────────────────────────────────────────────

  test.describe("Agent role", () => {
    test.beforeEach(async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.loginAndWaitForDashboard(USERS.agent.email, USERS.agent.password);
    });

    test("sidebar shows only agent nav links", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.assertSidebarLinks(SIDEBAR_LINKS_BY_ROLE.agent);
      await dashboard.assertSidebarLinkAbsent("New Ticket");
      await dashboard.assertSidebarLinkAbsent("SLA & Routing");
    });

    test("agent accessing /admin/settings is redirected to agent team queue", async ({ page }) => {
      await page.goto("/admin/settings/sla-routing");
      await expect(page).toHaveURL(/\/agent\/team-queue/);
    });

    test("agent accessing /tickets shows redirect to agent dashboard", async ({ page }) => {
      await page.goto("/tickets");
      await expect(page).toHaveURL(/\/agent\/my-tickets/);
    });

    test("Team Queue sidebar link navigates to /agent/team-queue", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.clickSidebarLink("Team Queue");
      await expect(page).toHaveURL(/\/agent\/team-queue/);
    });

    test("My Tickets sidebar link navigates to /agent/my-tickets", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.clickSidebarLink("My Tickets");
      await expect(page).toHaveURL(/\/agent\/my-tickets/);
    });
  });

  // ── Admin navigation ────────────────────────────────────────────────

  test.describe("Admin role", () => {
    test.beforeEach(async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      await login.loginAndWaitForDashboard(USERS.admin.email, USERS.admin.password);
    });

    test("sidebar shows all admin nav links", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.assertSidebarLinks(SIDEBAR_LINKS_BY_ROLE.admin);
      await dashboard.assertSidebarLinkAbsent("My Tickets");
      await dashboard.assertSidebarLinkAbsent("Team Queue");
    });

    test("/admin/dashboard redirects to /admin/settings/sla-routing", async ({ page }) => {
      await page.goto("/admin/dashboard");
      await expect(page).toHaveURL(/\/admin\/settings\/sla-routing/);
    });

    test("/admin/configuration legacy redirect works", async ({ page }) => {
      await page.goto("/admin/configuration");
      await expect(page).toHaveURL(/\/admin\/settings\/sla-routing/);
    });

    test("SLA & Routing sidebar link navigates correctly", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.clickSidebarLink("SLA & Routing");
      await expect(page).toHaveURL(/\/admin\/settings\/sla-routing/);
    });

    test("Teams & Agents sidebar link navigates correctly", async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await dashboard.clickSidebarLink("Teams & Agents");
      await expect(page).toHaveURL(/\/admin\/settings\/teams-agents/);
    });

    test("admin accessing /tickets is redirected to SLA routing", async ({ page }) => {
      await page.goto("/tickets");
      await expect(page).toHaveURL(/\/admin\/settings\/sla-routing/);
    });

    test("admin cannot access /tickets/:id (employee+agent only route)", async ({ page }) => {
      await page.goto("/tickets/some-ticket-id");
      // ProtectedRoute redirects admin to their dashboard
      await expect(page).toHaveURL(/\/admin\/settings\/sla-routing/);
    });
  });
});
