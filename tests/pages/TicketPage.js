/**
 * TicketPage — Page Object Model
 *
 * Covers three ticket-related surfaces:
 *   1. TicketSubmission  (src/pages/tickets/TicketSubmission/TicketSubmission.jsx)
 *   2. TicketDetail      (src/pages/tickets/TicketDetail/TicketDetail.jsx)
 *   3. TicketQueue       (src/pages/tickets/TicketQueue/TicketQueue.jsx)
 *      EmployeeDashboard (src/pages/employee/Dashboard/Dashboard.jsx)
 *      AgentDashboard    (src/pages/agent/Dashboard/Dashboard.jsx)
 *      AgentTeamQueue    (src/pages/agent/TeamQueue/TeamQueue.jsx)
 *
 * All selectors derived directly from the source components.
 */
export class TicketPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Ticket Submission Form ────────────────────────────────────────
    // IDs set explicitly on Input/Textarea/Select components in TicketSubmission.jsx
    this.titleInput = page.getByLabel("Title");
    this.descriptionInput = page.getByLabel("Description");
    this.prioritySelect = page.locator("#ticket-priority");
    this.categorySelect = page.locator("#ticket-category");
    this.fileUpload = page.locator("#ticket-attachments");
    this.submitButton = page.getByRole("button", { name: "Submit ticket" });
    this.cancelButton = page.getByRole("button", { name: "Cancel and go back to dashboard" });
    this.submittingButton = page.getByRole("button", { name: "Submitting…" });
    // Field-level error messages
    this.titleError = page.locator("#ticket-title ~ .input__error, #ticket-title + * .input__error");
    this.descriptionError = page.locator("#ticket-description ~ .textarea__error, #ticket-description + * .textarea__error");

    // ── Ticket Detail — Header card ───────────────────────────────────
    this.detailTitle = page.locator(".ticket-detail-header-title");
    this.detailHeaderBadges = page.locator(".ticket-detail-header-badges");
    this.detailCategoryBadge = page.locator(".ticket-detail-header-category");
    this.detailAssigneeBadge = page.locator(".ticket-detail-header-assignee");
    this.backToQueueButton = page.getByRole("button", { name: "Back to ticket queue" });

    // ── Ticket Detail — Description card ─────────────────────────────
    this.descriptionText = page.locator(".ticket-detail-description-text");

    // ── Ticket Detail — Comments ──────────────────────────────────────
    this.commentTextarea = page.getByLabel("Comment content");
    this.postCommentButton = page.getByRole("button", { name: "Post Comment" });
    this.commentsList = page.locator(".comments-list");
    this.emptyComments = page.getByText("No comments on this ticket yet.");

    // ── Ticket Detail — Activity Timeline ────────────────────────────
    this.activityList = page.locator(".activity-list");
    this.activityTimeline = page.locator(".activity-timeline-container");
    this.collapseTimelineButton = page.getByRole("button", { name: "Collapse" });
    this.expandTimelineButton = page.getByRole("button", { name: "Expand" });

    // ── Ticket Detail — Assignment (agent/admin only) ─────────────────
    this.assignAgentSelect = page.locator(".ticket-detail-reassign-form select.ai-assist-panel__select");
    this.assignButton = page.getByRole("button", { name: "Assign" });

    // ── Ticket Queue / List views ─────────────────────────────────────
    // The AgentTicketTable renders inside all three queue pages
    this.ticketTable = page.locator("table");
    this.ticketRows = page.locator("table tbody tr");
    this.loadingSpinner = page.getByText("Loading tickets...");
    this.emptyState = page.getByText("No tickets found");

    // ── Error / retry states ──────────────────────────────────────────
    this.errorMessage = page.locator(".ticket-detail-error p");
    this.retryButton = page.getByRole("button", { name: "Retry" });
    this.notFoundMessage = page.getByText("This ticket could not be found.");
  }

  /** Navigate directly to the ticket submission form. */
  async gotoSubmission() {
    await this.page.goto("/tickets");
  }

  /**
   * Navigate directly to a ticket detail page by ID.
   * @param {string} ticketId - UUID of the ticket.
   */
  async gotoDetail(ticketId) {
    await this.page.goto(`/tickets/${ticketId}`);
  }

  /**
   * Fill and submit the new ticket form.
   * Waits for submission to complete (button returns to normal state).
   *
   * @param {{ title: string, description: string, priority: string, categoryLabel: string }} data
   */
  async submitTicket({ title, description, priority, categoryLabel }) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.prioritySelect.selectOption({ label: priority });
    await this.categorySelect.selectOption({ label: categoryLabel });
    await this.submitButton.click();
  }

  /**
   * Post a comment on the currently open ticket detail page.
   * Waits until the comment form clears, confirming successful submission.
   *
   * @param {string} text
   */
  async postComment(text) {
    await this.commentTextarea.fill(text);
    await this.postCommentButton.click();
    // Form clears after success
    await this.commentTextarea.waitFor({ state: "visible" });
    await this.page.waitForFunction(
      () => document.querySelector('[aria-label="Comment content"]')?.value === ""
    );
  }

  /**
   * Assert a specific comment text is visible in the comments list.
   * @param {string} text
   */
  async assertCommentVisible(text) {
    await this.commentsList.getByText(text).waitFor({ state: "visible" });
  }

  /**
   * Assert an activity entry is visible in the timeline.
   * Matches partial text — action label or value change.
   *
   * @param {string} partialText
   */
  async assertActivityVisible(partialText) {
    await this.activityList.getByText(partialText, { exact: false }).waitFor({ state: "visible" });
  }

  /**
   * Click the first ticket row in a list/queue view by its title.
   * @param {string} title
   */
  async openTicketByTitle(title) {
    await this.ticketRows.filter({ hasText: title }).first().click();
    await this.detailTitle.waitFor({ state: "visible" });
  }

  /**
   * Assert the detail header shows the expected title.
   * @param {string} title
   */
  async assertDetailTitle(title) {
    await this.detailTitle.filter({ hasText: title }).waitFor({ state: "visible" });
  }

  /**
   * Wait until the ticket list has loaded at least one row.
   */
  async waitForTicketList() {
    await this.loadingSpinner.waitFor({ state: "hidden" });
    await this.ticketRows.first().waitFor({ state: "visible" });
  }
}
