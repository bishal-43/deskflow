/**
 * ConfigurationPage — Page Object Model
 *
 * Covers admin settings surfaces:
 *   src/pages/admin/settings/pages/SlaRouting/index.jsx
 *   src/pages/admin/settings/pages/TeamsAgents/index.jsx
 *   src/pages/admin/settings/components/AdminSettingsLayout.jsx
 *
 * All selectors derived directly from the source components.
 */
export class ConfigurationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Admin Settings Layout ─────────────────────────────────────────
    this.settingsLayout = page.locator(".admin-settings-layout");
    // Suspense fallback while lazy-loading admin sub-pages
    this.pageLoader = page.getByText("Loading settings page...");

    // ── SLA & Routing page ────────────────────────────────────────────
    this.slaPageTitle = page.locator(".sla-routing__title");
    this.slaTable = page.locator(".sla-table, table");
    this.slaEditButtons = page.getByRole("button", { name: "Edit" });
    this.slaSaveButton = page.getByRole("button", { name: "Save" });
    this.slaCancelButton = page.getByRole("button", { name: "Cancel" });
    // Inline edit fields rendered by SlaRow when editing
    this.responseHoursInput = page.locator('input[type="number"]').first();
    this.resolutionHoursInput = page.locator('input[type="number"]').last();

    // Category routing table
    this.routingTable = page.locator(".category-routing-table, .routing-table");
    this.assignCategoryButtons = page.getByRole("button", { name: /assign|map/i });

    // Category mapping modal
    this.categoryModal = page.locator(".modal, [role='dialog']");
    this.categoryModalSelect = page.locator("[role='dialog'] select, .modal select");
    this.categoryModalSaveButton = page.locator("[role='dialog']").getByRole("button", { name: /save|assign/i });
    this.categoryModalCloseButton = page.locator("[role='dialog']").getByRole("button", { name: /cancel|close/i });

    // ── Teams & Agents page ───────────────────────────────────────────
    this.teamsPageTitle = page.locator(".teams-agents__title");
    this.createTeamButton = page.getByRole("button", { name: "Create Team" });
    this.registerAgentButton = page.getByRole("button", { name: "Register New Agent" });

    // Team list — left column
    this.teamList = page.locator(".team-list, .teams-agents__col").first();

    // Team form modal (create or edit)
    this.teamNameInput = page.getByLabel("Team Name", { exact: false });
    this.teamDescriptionInput = page.getByLabel("Description", { exact: false });
    this.teamStatusSelect = page.getByLabel("Status", { exact: false });
    this.teamFormSubmitButton = page.locator("[role='dialog']").getByRole("button", { name: /create|save/i });
    this.teamFormCancelButton = page.locator("[role='dialog']").getByRole("button", { name: /cancel/i });

    // Delete team modal
    this.deleteConfirmButton = page.getByRole("button", { name: /delete|confirm/i });

    // Agent registration form modal
    this.agentFirstNameInput = page.getByLabel("First Name", { exact: false });
    this.agentLastNameInput = page.getByLabel("Last Name", { exact: false });
    this.agentEmailInput = page.getByLabel(/email/i);
    this.agentPasswordInput = page.getByLabel(/password/i);
    this.agentRegisterSubmitButton = page.locator("[role='dialog']").getByRole("button", { name: /register/i });

    // Team members table — right column
    this.teamMembersTable = page.locator(".team-members-table, table").last();

    // Error banner
    this.errorBanner = page.locator(".teams-agents__error-banner");
    this.retryButton = page.getByRole("button", { name: "Retry Connection" });
  }

  /** Navigate to the SLA & Routing settings page. */
  async gotoSlaRouting() {
    await this.page.goto("/admin/settings/sla-routing");
    await this.pageLoader.waitFor({ state: "hidden" });
  }

  /** Navigate to the Teams & Agents settings page. */
  async gotoTeamsAgents() {
    await this.page.goto("/admin/settings/teams-agents");
    await this.pageLoader.waitFor({ state: "hidden" });
  }

  /**
   * Wait until the SLA table is loaded (spinner gone, table visible).
   */
  async waitForSlaTable() {
    await this.page.getByText("Loading SLA rules...", { exact: false })
      .waitFor({ state: "hidden" })
      .catch(() => {}); // loader may already be gone
    await this.slaTable.waitFor({ state: "visible" });
  }

  /**
   * Click Edit on the SLA row for a given priority tier.
   * @param {"LOW" | "MEDIUM" | "HIGH" | "URGENT"} priority
   */
  async editSlaRow(priority) {
    await this.page
      .locator("tr", { hasText: priority })
      .getByRole("button", { name: "Edit" })
      .click();
  }

  /**
   * Fill the inline SLA edit fields and save.
   * @param {{ responseHours: number, resolutionHours: number }} values
   */
  async fillAndSaveSlaRow({ responseHours, resolutionHours }) {
    await this.responseHoursInput.fill(String(responseHours));
    await this.resolutionHoursInput.fill(String(resolutionHours));
    await this.slaSaveButton.click();
  }

  /**
   * Open the Create Team modal, fill it, and submit.
   * @param {{ name: string, description?: string, status?: string }} data
   */
  async createTeam({ name, description = "", status = "ACTIVE" }) {
    await this.createTeamButton.click();
    await this.teamNameInput.fill(name);
    if (description) await this.teamDescriptionInput.fill(description);
    await this.teamFormSubmitButton.click();
  }

  /**
   * Open the Register Agent modal and fill the form.
   * @param {{ firstName: string, lastName: string, email: string, password: string }} data
   */
  async registerAgent({ firstName, lastName, email, password }) {
    await this.registerAgentButton.click();
    await this.agentFirstNameInput.fill(firstName);
    await this.agentLastNameInput.fill(lastName);
    await this.agentEmailInput.fill(email);
    await this.agentPasswordInput.fill(password);
    await this.agentRegisterSubmitButton.click();
  }

  /**
   * Assert the Teams & Agents page title is visible, confirming the page loaded.
   */
  async assertTeamsPageLoaded() {
    await this.teamsPageTitle.waitFor({ state: "visible" });
  }

  /**
   * Assert the SLA & Routing page title is visible.
   */
  async assertSlaPageLoaded() {
    await this.slaPageTitle.waitFor({ state: "visible" });
  }
}
