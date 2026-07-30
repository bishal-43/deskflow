/**
 * AI Assist Panel
 *
 * Covers AIAssistPanel.jsx on the ticket detail page (agent role only).
 *
 * Strategy:
 *  - ML API calls are mocked via page.route() so tests are not
 *    dependent on the external ML service being available.
 *  - The real Spring Boot API (ticket fetch, ticket update) runs normally.
 *  - Tests that verify "applied" state rely on the PUT /tickets/:id
 *    call succeeding, so a real ticket ID is fetched first.
 */
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage.js";
import { TicketPage } from "../../pages/TicketPage.js";
import { AIAssistPage } from "../../pages/AIAssistPage.js";
import { USERS } from "../../fixtures/mockData.js";

test.describe("AI Assist Panel", () => {
  /** Resolved in beforeEach: first ticket ID from the agent's team queue */
  let firstTicketId;

  test.beforeEach(async ({ page }) => {
    // Log in as agent
    const login = new LoginPage(page);
    await login.goto();
    await login.loginAndWaitForDashboard(USERS.agent.email, USERS.agent.password);

    // Get the first ticket ID from the team queue so we have a real UUID
    const ticket = new TicketPage(page);
    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();

    firstTicketId = await page.evaluate(() => {
      // The ticket row links contain the ticket ID in their href
      const link = document.querySelector("table tbody tr a, table tbody tr [data-ticket-id]");
      if (link) {
        const href = link.getAttribute("href") || "";
        const match = href.match(/\/tickets\/([^/?]+)/);
        return match ? match[1] : null;
      }
      return null;
    });
  });

  // ── Rendering with mocked ML ──────────────────────────────────────────

  test.describe("with mocked ML API", () => {
    test("panel shows suggested category and confidence badge", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.85 },
        priority: { priority: "HIGH", confidence: 0.75 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await expect(ai.categorySuggestionValue).toBeVisible();
      await expect(ai.categoryConfidenceBadge).toContainText("85%");
    });

    test("panel shows suggested priority confidence badge", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.9 },
        priority: { priority: "MEDIUM", confidence: 0.62 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await expect(ai.priorityConfidenceBadge).toContainText("62%");
    });

    test("'needs manual triage' priority shows Manual review required label", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.8 },
        priority: { priority: "needs manual triage", confidence: 0.3 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await expect(ai.manualReviewBadge).toBeVisible();
      await expect(ai.manualReviewBadge).toHaveText("Manual review required");
      // Priority confidence badge should not show for manual triage
      await expect(ai.priorityConfidenceBadge).toHaveCount(0);
    });

    test("similar tickets list renders up to 3 items", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.8 },
        priority: { priority: "HIGH", confidence: 0.7 },
        similar: {
          similar_tickets: [
            { ticket_id: "mock-1", title: "VPN Issue One", similarity: 0.88 },
            { ticket_id: "mock-2", title: "VPN Issue Two", similarity: 0.74 },
            { ticket_id: "mock-3", title: "VPN Issue Three", similarity: 0.61 },
          ],
        },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await ai.assertSimilarTicketCount(3);
      await expect(ai.similarTicketItems.nth(0)).toContainText("VPN Issue One");
      await expect(ai.similarTicketItems.nth(0)).toContainText("88%");
    });

    test("no similar tickets shows empty state message", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.8 },
        priority: { priority: "HIGH", confidence: 0.7 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await expect(ai.noSimilarTickets).toBeVisible();
    });

    test("ML service errors show error states for each section", async ({ page }) => {
      const ai = new AIAssistPage(page);
      await ai.mockMlApisWithErrors();

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await expect(ai.categoryError).toBeVisible();
      await expect(ai.priorityError).toBeVisible();
      await expect(ai.similarTicketsError).toBeVisible();
    });
  });

  // ── Override flow ─────────────────────────────────────────────────────

  test.describe("Override interactions", () => {
    test("clicking Override on category shows dropdown", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.6 },
        priority: { priority: "HIGH", confidence: 0.7 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await ai.overrideCategoryButton.click();
      await expect(ai.categoryOverrideSelect).toBeVisible();
      await expect(ai.saveCategoryButton).toBeVisible();
      await expect(ai.cancelCategoryButton).toBeVisible();
    });

    test("clicking Cancel in override mode restores suggestion view", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.7 },
        priority: { priority: "HIGH", confidence: 0.7 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await ai.overrideCategoryButton.click();
      await ai.cancelCategoryButton.click();

      // Back to suggestion view
      await expect(ai.categorySuggestionValue).toBeVisible();
      await expect(ai.categoryOverrideSelect).toHaveCount(0);
    });

    test("clicking Override on priority shows dropdown with 4 options", async ({ page }) => {
      const ai = new AIAssistPage(page);

      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.7 },
        priority: { priority: "LOW", confidence: 0.65 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      await ai.overridePriorityButton.click();
      await expect(ai.priorityOverrideSelect).toBeVisible();

      const options = await ai.priorityOverrideSelect.locator("option").allTextContents();
      // 4 options + 1 disabled placeholder
      expect(options.filter((o) => o !== "Select priority...")).toHaveLength(4);
    });
  });

  // ── Applied state persistence ─────────────────────────────────────────

  test.describe("Applied state", () => {
    test("after accepting category the Applied badge appears and Accept/Override buttons are gone", async ({ page }) => {
      const ai = new AIAssistPage(page);

      // The suggestion must be a category that exists in the DB for Accept to be enabled
      // Use a category that matches the real DB — mock returns a recognizable name
      await ai.mockMlApis({
        category: { category: "Technical", confidence: 0.9 },
        priority: { priority: "HIGH", confidence: 0.8 },
        similar: { similar_tickets: [] },
      });

      await page.goto(`/tickets/${firstTicketId}`);
      await ai.waitForPanelReady();

      // Only proceed if Accept is enabled (category is mappable)
      const acceptEnabled = await ai.acceptCategoryButton.isEnabled().catch(() => false);
      if (!acceptEnabled) {
        test.skip(); // Skip if category can't be mapped in this environment
        return;
      }

      await ai.acceptCategory();
      await expect(ai.categoryAppliedBadge).toBeVisible();
      await expect(ai.categoryAppliedBadge).toContainText("Applied");
      await expect(ai.acceptCategoryButton).toHaveCount(0);
    });
  });
});
