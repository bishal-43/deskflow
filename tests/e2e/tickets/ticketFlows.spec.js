/**
 * Ticket Module — Submission, Detail, Comments & Timeline
 *
 * Covers:
 *   TicketSubmission.jsx  — employee creates a ticket
 *   TicketDetail.jsx      — detail view, comments, activity timeline
 *   AgentTeamQueue.jsx    — agent browses and opens tickets
 */
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage.js";
import { TicketPage } from "../../pages/TicketPage.js";
import { DashboardPage } from "../../pages/DashboardPage.js";
import { USERS } from "../../fixtures/mockData.js";
import { generateRandomTicketData } from "../../utils/testData.js";

// ── Employee: ticket submission ──────────────────────────────────────────────

test.describe("Employee — Ticket Submission", () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginAndWaitForDashboard(USERS.employee.email, USERS.employee.password);
  });

  test("submission form renders all required fields", async ({ page }) => {
    const ticket = new TicketPage(page);
    await ticket.gotoSubmission();
    await expect(ticket.titleInput).toBeVisible();
    await expect(ticket.descriptionInput).toBeVisible();
    await expect(ticket.prioritySelect).toBeVisible();
    await expect(ticket.categorySelect).toBeVisible();
    await expect(ticket.submitButton).toBeVisible();
    await expect(ticket.cancelButton).toBeVisible();
  });

  test("submitting empty form shows validation errors", async ({ page }) => {
    const ticket = new TicketPage(page);
    await ticket.gotoSubmission();
    await ticket.submitButton.click();
    // Title and description are required — errors should appear
    await expect(page.getByText("Title is required")).toBeVisible();
    await expect(page.getByText("Description is required")).toBeVisible();
  });

  test("cancel button returns to employee dashboard", async ({ page }) => {
    const ticket = new TicketPage(page);
    await ticket.gotoSubmission();
    await ticket.cancelButton.click();
    await expect(page).toHaveURL(/\/employee\/dashboard/);
  });

  test("employee can successfully submit a new ticket", async ({ page }) => {
    const ticket = new TicketPage(page);
    const data = generateRandomTicketData();

    await ticket.gotoSubmission();

    // Wait for categories to load before trying to select one
    await ticket.categorySelect.waitFor({ state: "visible" });
    await page.waitForFunction(
      () => document.querySelector("#ticket-category")?.options?.length > 1
    );

    await ticket.titleInput.fill(data.title);
    await ticket.descriptionInput.fill(data.description);
    await ticket.prioritySelect.selectOption({ value: data.priority });
    // Select the first available category option
    await ticket.categorySelect.selectOption({ index: 1 });

    await ticket.submitButton.click();

    // On success, the hook navigates back to the employee dashboard
    await expect(page).toHaveURL(/\/employee\/dashboard/);
    await expect(page.getByText("Ticket submitted successfully")).toBeVisible();
  });

  test("title character limit warning appears near 255 chars", async ({ page }) => {
    const ticket = new TicketPage(page);
    await ticket.gotoSubmission();
    // Fill to 90% of the 255-char limit to trigger the hint
    await ticket.titleInput.fill("A".repeat(220));
    await expect(page.locator(".ticket-submission-form__char-hint")).toBeVisible();
  });
});

// ── Employee: ticket detail view ─────────────────────────────────────────────

test.describe("Employee — Ticket Detail", () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginAndWaitForDashboard(USERS.employee.email, USERS.employee.password);
  });

  test("employee can open a ticket from My Tickets and see detail view", async ({ page }) => {
    const ticket = new TicketPage(page);

    // Go to the employee dashboard (My Tickets list)
    await page.goto("/employee/dashboard");
    await ticket.waitForTicketList();

    // Click the first ticket in the list
    await ticket.ticketRows.first().click();

    // Confirm we landed on a ticket detail page
    await expect(page).toHaveURL(/\/tickets\/.+/);
    await ticket.detailTitle.waitFor({ state: "visible" });
  });

  test("back to queue button returns to dashboard", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/employee/dashboard");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    await ticket.backToQueueButton.waitFor({ state: "visible" });
    await ticket.backToQueueButton.click();
    await expect(page).toHaveURL(/\/tickets$/);
  });

  test("employee can post a comment on a ticket", async ({ page }) => {
    const ticket = new TicketPage(page);
    const commentText = `E2E comment ${Date.now()}`;

    await page.goto("/employee/dashboard");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    await ticket.commentTextarea.waitFor({ state: "visible" });

    await ticket.postComment(commentText);
    await ticket.assertCommentVisible(commentText);
  });

  test("activity timeline is visible and contains at least one entry", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/employee/dashboard");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();

    // Wait for timeline to load
    await ticket.activityList.waitFor({ state: "visible" });
    const count = await ticket.activityList.locator(".activity-item-node").count();
    expect(count).toBeGreaterThan(0);
  });

  test("employee sees AI Assist panel is NOT rendered", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/employee/dashboard");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    // The AI Assist panel only renders for agents
    await expect(page.locator(".ai-assist-panel__content")).toHaveCount(0);
  });
});

// ── Agent: queue and detail view ─────────────────────────────────────────────

test.describe("Agent — Team Queue & Ticket Detail", () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginAndWaitForDashboard(USERS.agent.email, USERS.agent.password);
  });

  test("agent sees the Team Queue with ticket rows", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();
    const rowCount = await ticket.ticketRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test("agent can open a ticket from the Team Queue", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    await expect(page).toHaveURL(/\/tickets\/.+/);
    await ticket.detailTitle.waitFor({ state: "visible" });
  });

  test("AI Assist panel is rendered for agent on ticket detail", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    await expect(page.locator(".ai-assist-panel__content")).toBeVisible();
  });

  test("agent can post a comment on a ticket", async ({ page }) => {
    const ticket = new TicketPage(page);
    const commentText = `Agent E2E comment ${Date.now()}`;

    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();
    await ticket.commentTextarea.waitFor({ state: "visible" });

    await ticket.postComment(commentText);
    await ticket.assertCommentVisible(commentText);
  });

  test("agent can collapse and expand the activity timeline", async ({ page }) => {
    const ticket = new TicketPage(page);
    await page.goto("/agent/team-queue");
    await ticket.waitForTicketList();
    await ticket.ticketRows.first().click();

    await ticket.activityList.waitFor({ state: "visible" });
    await ticket.collapseTimelineButton.click();
    await expect(ticket.activityList).toBeHidden();

    await ticket.expandTimelineButton.click();
    await expect(ticket.activityList).toBeVisible();
  });
});
