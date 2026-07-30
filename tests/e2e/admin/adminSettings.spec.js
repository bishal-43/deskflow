/**
 * Admin Settings — SLA & Routing, Teams & Agents
 *
 * Covers:
 *   SlaRouting/index.jsx    — SLA policy table + category routing
 *   TeamsAgents/index.jsx   — Teams CRUD + agent registration
 *   AdminSettingsLayout.jsx — Lazy-load Suspense wrapper
 */
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage.js";
import { ConfigurationPage } from "../../pages/ConfigurationPage.js";
import { USERS } from "../../fixtures/mockData.js";
import { generateRandomTeamData, generateRandomAgentData } from "../../utils/testData.js";

test.describe("Admin Settings", () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginAndWaitForDashboard(USERS.admin.email, USERS.admin.password);
  });

  // ── SLA & Routing ─────────────────────────────────────────────────────

  test.describe("SLA & Routing", () => {
    test("SLA & Routing page loads with correct title", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoSlaRouting();
      await config.assertSlaPageLoaded();
      await expect(config.slaPageTitle).toHaveText("SLA & Routing Rules");
    });

    test("SLA table renders priority rows (LOW, MEDIUM, HIGH, URGENT)", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoSlaRouting();
      await config.waitForSlaTable();

      for (const priority of ["LOW", "MEDIUM", "HIGH", "URGENT"]) {
        await expect(page.locator("tr", { hasText: priority })).toBeVisible();
      }
    });

    test("admin can edit and save an SLA row", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoSlaRouting();
      await config.waitForSlaTable();

      // Edit the LOW priority row
      await config.editSlaRow("LOW");
      await config.fillAndSaveSlaRow({ responseHours: 10, resolutionHours: 24 });

      // Toast should confirm save
      await expect(page.getByText("SLA rules updated successfully")).toBeVisible();
    });

    test("SLA edit validation: resolution time less than response time shows error", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoSlaRouting();
      await config.waitForSlaTable();

      await config.editSlaRow("MEDIUM");
      // Resolution (5h) < Response (10h) — should error
      await config.fillAndSaveSlaRow({ responseHours: 10, resolutionHours: 5 });

      await expect(page.getByText(/Resolution Time must be greater/i)).toBeVisible();
    });

    test("cancel edit restores original SLA row state", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoSlaRouting();
      await config.waitForSlaTable();

      await config.editSlaRow("HIGH");
      await config.slaCancelButton.click();

      // Edit inputs should be gone, row is back to read state
      await expect(config.responseHoursInput).toHaveCount(0);
    });
  });

  // ── Teams & Agents ────────────────────────────────────────────────────

  test.describe("Teams & Agents", () => {
    test("Teams & Agents page loads with correct title", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();
      await expect(config.teamsPageTitle).toHaveText("Teams & Agents");
    });

    test("Create Team and Register Agent buttons are visible", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();
      await expect(config.createTeamButton).toBeVisible();
      await expect(config.registerAgentButton).toBeVisible();
    });

    test("admin can create a new team", async ({ page }) => {
      const config = new ConfigurationPage(page);
      const team = generateRandomTeamData();

      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();
      await config.createTeam({ name: team.name, description: team.description });

      // Toast confirms creation, team name appears in the list
      await expect(page.getByText("Team created successfully")).toBeVisible();
      await expect(page.getByText(team.name)).toBeVisible();
    });

    test("creating a team with empty name shows validation error", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();

      await config.createTeamButton.click();
      await config.teamFormSubmitButton.click();
      await expect(page.getByText("Team name is required")).toBeVisible();
    });

    test("admin can register a new agent", async ({ page }) => {
      const config = new ConfigurationPage(page);
      const agent = generateRandomAgentData();

      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();
      await config.registerAgent({
        firstName: agent.firstName,
        lastName: agent.lastName,
        email: agent.email,
        password: agent.password,
      });

      await expect(page.getByText("Agent registered successfully")).toBeVisible();
    });

    test("registering agent with duplicate email shows 409 error", async ({ page }) => {
      const config = new ConfigurationPage(page);
      await config.gotoTeamsAgents();
      await config.assertTeamsPageLoaded();

      // Use an already-registered email
      await config.registerAgent({
        firstName: "Duplicate",
        lastName: "Agent",
        email: USERS.agent.email,
        password: "TestAgent@123",
      });

      await expect(page.getByText("Email address is already registered")).toBeVisible();
    });
  });
});
