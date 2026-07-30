/**
 * DashboardPage — Page Object Model
 *
 * Covers the shared authenticated shell:
 *   src/components/layout/Header/Header.jsx
 *   src/components/layout/Sidebar/Sidebar.jsx
 *   src/layouts/MainLayout/MainLayout.jsx
 *
 * Used as a base for all authenticated page views.
 * Specific page content (tickets, admin panels) is handled by their own POMs.
 */
export class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Header ────────────────────────────────────────────────────────
    this.header = page.locator("header.header");
    this.logoutButton = page.getByRole("button", { name: "Log out" });
    this.themeToggle = page.locator(".header__theme-toggle");
    this.menuButton = page.locator(".header__menu-btn");

    // User info — .header__user contains "Welcome, <name> (Role)"
    this.userInfo = page.locator(".header__user");
    // The <strong> inside .header__user holds just the name
    this.userName = page.locator(".header__user strong");
    this.roleBadge = page.locator(".header__role-badge");

    // ── Sidebar ───────────────────────────────────────────────────────
    this.sidebar = page.locator("#sidebar");
    this.sidebarLogo = page.locator(".sidebar__logo h1");

    // ── Global loading state ──────────────────────────────────────────
    // Shown by ProtectedRoute while verifying session
    this.sessionLoader = page.getByText("Verifying session...");
  }

  /**
   * Click a sidebar navigation link by its visible label text.
   * Waits for the navigation to settle after clicking.
   *
   * @param {string} label - e.g. "Team Queue", "SLA & Routing"
   */
  async clickSidebarLink(label) {
    await this.sidebar.getByRole("link", { name: label }).click();
  }

  /**
   * Assert a sidebar link is present and optionally active (highlighted).
   *
   * @param {string} label
   * @param {{ active?: boolean }} [options]
   */
  async assertSidebarLink(label, { active = false } = {}) {
    const link = this.sidebar.getByRole("link", { name: label });
    await link.waitFor({ state: "visible" });
    if (active) {
      await link.evaluate((el) => {
        if (!el.classList.contains("sidebar__link--active")) {
          throw new Error(`Expected link "${el.textContent}" to be active`);
        }
      });
    }
  }

  /**
   * Assert which sidebar links are visible — used to verify role-based nav.
   *
   * @param {string[]} expectedLabels - Exact label strings that should appear.
   */
  async assertSidebarLinks(expectedLabels) {
    for (const label of expectedLabels) {
      await this.sidebar.getByRole("link", { name: label }).waitFor({ state: "visible" });
    }
  }

  /**
   * Assert a sidebar link does NOT exist for this role.
   *
   * @param {string} label
   */
  async assertSidebarLinkAbsent(label) {
    await this.sidebar.getByRole("link", { name: label }).waitFor({ state: "hidden" });
  }

  /**
   * Log out and wait until the URL returns to /login.
   */
  async logout() {
    await this.logoutButton.click();
    await this.page.waitForURL("**/login");
  }

  /**
   * Assert the authenticated header is visible with the correct user name.
   *
   * @param {string} [expectedName] - Optional user name to assert in the header.
   */
  async assertAuthenticated(expectedName) {
    await this.logoutButton.waitFor({ state: "visible" });
    if (expectedName) {
      await this.userName.filter({ hasText: expectedName }).waitFor({ state: "visible" });
    }
  }

  /**
   * Assert the role badge shows the expected role label.
   *
   * @param {string} role - e.g. "Agent", "Admin", "Employee"
   */
  async assertRoleBadge(role) {
    await this.roleBadge.filter({ hasText: `(${role})` }).waitFor({ state: "visible" });
  }

  /**
   * Toggle the mobile sidebar via the hamburger menu button.
   */
  async openMobileSidebar() {
    await this.menuButton.click();
    await this.sidebar.waitFor({ state: "visible" });
  }
}
