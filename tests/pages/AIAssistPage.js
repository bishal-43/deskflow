/**
 * AIAssistPage — Page Object Model
 *
 * Covers src/pages/tickets/TicketDetail/components/AIAssistPanel.jsx
 *
 * The AI Assist panel is only rendered on ticket detail pages for the
 * agent role. All selectors derived directly from the source component.
 *
 * ML API calls (classify_category, /priority, /similar-tickets) are
 * proxied through Vite's /ml-api route in development. Tests that
 * exercise this panel must either:
 *   a) Have the ML service running and accessible, OR
 *   b) Mock the /ml-api/* routes using page.route()
 */
export class AIAssistPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Panel container ───────────────────────────────────────────────
    // The panel is a Card with title "AI Assist" (contains an icon + span)
    this.panel = page.locator(".ai-assist-panel__content");

    // ── Section headings ──────────────────────────────────────────────
    this.suggestedCategoryHeading = page.locator("#ai-suggested-category-title");
    this.suggestedPriorityHeading = page.locator("#ai-suggested-priority-title");
    this.similarTicketsHeading = page.locator("#ai-similar-tickets-title");

    // ── Category section ──────────────────────────────────────────────
    // Suggested value shown when prediction is available
    this.categorySuggestionValue = page.locator(".ai-assist-panel__suggestion-value").first();
    this.categoryConfidenceBadge = page.locator(".ai-assist-panel__section").first()
      .locator(".ai-assist-panel__confidence-badge");
    this.acceptCategoryButton = page.locator("section[aria-labelledby='ai-suggested-category-title']")
      .getByRole("button", { name: "Accept" });
    this.overrideCategoryButton = page.locator("section[aria-labelledby='ai-suggested-category-title']")
      .getByRole("button", { name: "Override" });

    // Override mode — dropdown + save/cancel
    this.categoryOverrideSelect = page.getByLabel("Select override category");
    this.saveCategoryButton = page.locator("section[aria-labelledby='ai-suggested-category-title']")
      .getByRole("button", { name: "Save" });
    this.cancelCategoryButton = page.locator("section[aria-labelledby='ai-suggested-category-title']")
      .getByRole("button", { name: "Cancel" });

    // Applied state badge (✓ Applied)
    this.categoryAppliedBadge = page.locator(".ai-assist-panel__section")
      .first()
      .locator(".ai-assist-panel__applied-badge");

    // Loading and error states for category
    this.categoryLoader = page.getByText("Predicting category...");
    this.categoryError = page.getByText("Failed to load category prediction.");

    // ── Priority section ──────────────────────────────────────────────
    this.priorityConfidenceBadge = page.locator(".ai-assist-panel__section").nth(1)
      .locator(".ai-assist-panel__confidence-badge");
    this.acceptPriorityButton = page.locator("section[aria-labelledby='ai-suggested-priority-title']")
      .getByRole("button", { name: "Accept" });
    this.overridePriorityButton = page.locator("section[aria-labelledby='ai-suggested-priority-title']")
      .getByRole("button", { name: "Override" });
    this.manualReviewBadge = page.locator(".ai-assist-panel__manual-review");

    // Override mode
    this.priorityOverrideSelect = page.getByLabel("Select override priority");
    this.savePriorityButton = page.locator("section[aria-labelledby='ai-suggested-priority-title']")
      .getByRole("button", { name: "Save" });
    this.cancelPriorityButton = page.locator("section[aria-labelledby='ai-suggested-priority-title']")
      .getByRole("button", { name: "Cancel" });

    // Applied state badge
    this.priorityAppliedBadge = page.locator(".ai-assist-panel__section")
      .nth(1)
      .locator(".ai-assist-panel__applied-badge");

    // Loading and error states for priority
    this.priorityLoader = page.getByText("Predicting priority...");
    this.priorityError = page.getByText("Failed to load priority prediction.");

    // ── Similar tickets section ───────────────────────────────────────
    this.similarTicketsList = page.locator(".ai-assist-panel__similar-list");
    this.similarTicketItems = page.locator(".ai-assist-panel__similar-item");
    this.similarTicketsLoader = page.getByText("Fetching similar tickets...");
    this.similarTicketsError = page.getByText("Failed to load similar tickets.");
    this.noSimilarTickets = page.getByText("No similar tickets found.");
  }

  /**
   * Wait for all three AI panel sections to finish loading.
   * Safe to call after navigating to a ticket detail page.
   */
  async waitForPanelReady() {
    await this.categoryLoader.waitFor({ state: "hidden" });
    await this.priorityLoader.waitFor({ state: "hidden" });
    await this.similarTicketsLoader.waitFor({ state: "hidden" });
  }

  /**
   * Accept the AI-suggested category.
   * Waits for the Applied badge to appear, confirming the update succeeded.
   */
  async acceptCategory() {
    await this.acceptCategoryButton.click();
    await this.categoryAppliedBadge.waitFor({ state: "visible" });
  }

  /**
   * Override the category with a specific option from the dropdown.
   * Waits for the Applied badge to appear after saving.
   *
   * @param {string} categoryLabel - Visible text of the category option to select.
   */
  async overrideCategory(categoryLabel) {
    await this.overrideCategoryButton.click();
    await this.categoryOverrideSelect.selectOption({ label: categoryLabel });
    await this.saveCategoryButton.click();
    await this.categoryAppliedBadge.waitFor({ state: "visible" });
  }

  /**
   * Accept the AI-suggested priority.
   * Waits for the Applied badge to appear.
   */
  async acceptPriority() {
    await this.acceptPriorityButton.click();
    await this.priorityAppliedBadge.waitFor({ state: "visible" });
  }

  /**
   * Override the priority with a specific option.
   * @param {"LOW" | "MEDIUM" | "HIGH" | "URGENT"} priorityValue
   */
  async overridePriority(priorityValue) {
    await this.overridePriorityButton.click();
    await this.priorityOverrideSelect.selectOption({ value: priorityValue });
    await this.savePriorityButton.click();
    await this.priorityAppliedBadge.waitFor({ state: "visible" });
  }

  /**
   * Assert the suggested category text is visible.
   * @param {string} categoryName
   */
  async assertSuggestedCategory(categoryName) {
    await this.categorySuggestionValue.filter({ hasText: categoryName }).waitFor({ state: "visible" });
  }

  /**
   * Assert a given number of similar ticket items are shown.
   * @param {number} count
   */
  async assertSimilarTicketCount(count) {
    await this.similarTicketItems.nth(count - 1).waitFor({ state: "visible" });
  }

  /**
   * Click a similar ticket link by title and wait for the detail page to load.
   * @param {string} title
   */
  async clickSimilarTicket(title) {
    await this.similarTicketsList.getByText(title, { exact: false }).click();
    await this.page.waitForURL(/\/tickets\/.+/);
  }

  /**
   * Mock all three ML API endpoints so the AI panel renders in a
   * predictable state without needing the real ML service.
   *
   * Call this before navigating to the ticket detail page.
   *
   * @param {object} [responses]
   * @param {object} [responses.category]  - Category prediction response body.
   * @param {object} [responses.priority]  - Priority prediction response body.
   * @param {object} [responses.similar]   - Similar tickets response body.
   */
  async mockMlApis({
    category = { category: "Technical", confidence: 0.85 },
    priority = { priority: "HIGH", confidence: 0.75 },
    similar = {
      similar_tickets: [
        { ticket_id: "mock-1", title: "Similar Ticket One", similarity: 0.88 },
        { ticket_id: "mock-2", title: "Similar Ticket Two", similarity: 0.72 },
      ],
    },
  } = {}) {
    await this.page.route("**/ml-api/classify_category", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(category) })
    );
    await this.page.route("**/ml-api/priority", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(priority) })
    );
    await this.page.route("**/ml-api/similar-tickets/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(similar) })
    );
  }

  /**
   * Mock all ML endpoints to return errors, testing the error state UI.
   */
  async mockMlApisWithErrors() {
    await this.page.route("**/ml-api/**", (route) =>
      route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ detail: "ML service unavailable" }) })
    );
  }
}
