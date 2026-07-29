/**
 * ticketService
 *
 * Mock data layer standing in for a real backend/API. Every export
 * returns a Promise with an artificial delay so pages can exercise a
 * realistic loading state (see `Loader` usage in the dashboards).
 * Swap the internals for real `fetch` calls once an API exists -
 * consuming pages do not need to change.
 */

import apiClient from "@/services/apiClient";
import { delayWithValue as delay } from "@/utils/delay";
import { DEFAULT_CATEGORY_ID } from "@/constants/validation";

const agentTickets = [
  { id: 101, subject: "Password reset for M. Rao", requester: "Meera Rao", priority: "high", status: "Open" },
  { id: 102, subject: "Printer not detected", requester: "Aman Verma", priority: "medium", status: "In Progress" },
  { id: 103, subject: "New hire equipment setup", requester: "Priya Nair", priority: "low", status: "Open" },
  { id: 104, subject: "Email sync issue", requester: "Karan Shah", priority: "medium", status: "Resolved" },
];

const teamStats = {
  totalTickets: 128,
  openTickets: 24,
  resolvedThisWeek: 37,
  activeAgents: 6,
};

const recentActivity = [
  { id: 1, actor: "Priya Nair", action: "Resolved ticket #98", status: "Resolved" },
  { id: 2, actor: "Karan Shah", action: "Escalated ticket #104", status: "High" },
  { id: 3, actor: "Aman Verma", action: "Created ticket #109", status: "Open" },
];

/** Fetch the current user's tickets (Employee dashboard). */
export async function fetchEmployeeTickets() {
  const payload = await apiClient.get("/tickets");
  return Array.isArray(payload) ? payload : (payload.content ?? []);
}

/** Create a new ticket on behalf of the current employee. */
export function createTicket({ subject, priority }) {
  return apiClient.post("/tickets", {
    title: subject,
    description: subject,
    priority: priority.toUpperCase(),
    status: "OPEN",
    categoryId: DEFAULT_CATEGORY_ID
  });
}

/** Fetch tickets assigned to the current agent. */
export function fetchAgentTickets() {
  return delay([...agentTickets]);
}

/** Mark a ticket as resolved (Agent dashboard). */
export function resolveTicket(ticketId) {
  const ticket = agentTickets.find((t) => t.id === ticketId);
  if (ticket) ticket.status = "Resolved";
  return delay(ticket, 300);
}

/** Fetch org-wide summary numbers for the Admin dashboard. */
export function fetchTeamStats() {
  return delay({ ...teamStats });
}

/** Fetch the latest activity feed for the Admin dashboard. */
export function fetchRecentActivity() {
  return delay([...recentActivity]);
}

/* =========================================================
 * Ticket Queue module - real API integration
 *
 * The functions below back the `/tickets` and `/tickets/:id` pages
 * and call the actual backend (see `apiClient`), unlike the mock
 * functions above. They are kept in this same file since they cover
 * the same `ticket` resource; the dashboards above are untouched.
 * ========================================================= */

const TICKETS_ENDPOINT = "/tickets";

/**
 * Normalizes the backend's `PageResponse<TicketResponse>` shape into a
 * consistent shape for the UI. Tolerates plain arrays and Spring Data
 * field names (`content`/`number`).
 */
function normalizeTicketPage(payload) {
  if (Array.isArray(payload)) {
    return {
      items: payload,
      page: 0,
      totalPages: 1,
      totalElements: payload.length,
    };
  }

  return {
    items: payload.content ?? payload.items ?? payload.data ?? [],
    page: payload.pageNumber ?? payload.number ?? payload.page ?? 0,
    totalPages: payload.totalPages ?? 1,
    totalElements:
      payload.totalElements ?? (payload.content ?? payload.items ?? []).length,
  };
}

/**
 * Fetch a page of tickets from the backend.
 * Params match the `GET /tickets` contract exactly.
 */
export async function fetchTickets({
  page = 0,
  size = 10,
  search = "",
  status = "",
  priority = "",
  category = "",
  assignee = "",
  sortBy = "createdAt",
  sortDir = "desc",
} = {}) {
  const payload = await apiClient.get(TICKETS_ENDPOINT, {
    page,
    size,
    search,
    status,
    priority,
    category,
    assignee,
    sortBy,
    sortDir,
  });

  return normalizeTicketPage(payload);
}

/** Fetch a single ticket, including every field the backend returns. */
export function fetchTicketById(ticketId) {
  return apiClient.get(`${TICKETS_ENDPOINT}/${ticketId}`);
}

/**
 * Fetch a page of team tickets from the backend.
 *
 * Calls `GET /tickets/team`:
 *   - AGENT: backend resolves the team from the JWT; no teamId needed.
 *   - ADMIN: teamId must be supplied.
 */
export async function fetchTeamTickets({
  teamId = "",
  page = 0,
  size = 10,
  sortBy = "createdAt",
  sortDir = "desc",
} = {}) {
  const params = { page, size, sortBy, sortDir };
  if (teamId) params.teamId = teamId;

  const payload = await apiClient.get(`${TICKETS_ENDPOINT}/team`, params);
  return normalizeTicketPage(payload);
}

/**
 * Fetch all tickets directly assigned to the authenticated agent.
 * Calls `GET /tickets/my` (AGENT role only).
 */
export async function fetchMyTickets({
  page = 0,
  size = 10,
  sortBy = "createdAt",
  sortDir = "desc",
} = {}) {
  const payload = await apiClient.get(`${TICKETS_ENDPOINT}/my`, { page, size, sortBy, sortDir });
  return normalizeTicketPage(payload);
}

/**
 * Submit a new ticket, optionally with file attachments.
 *
 * Sends as multipart/form-data when files are present (required by
 * the backend for attachment upload), or plain JSON otherwise.
 *
 * @param {{ title, description, priority, categoryId }} fields
 * @param {File[]} [files]
 * @returns {Promise<TicketResponse>}
 */
export function submitTicket(fields, files = []) {
  if (files.length === 0) {
    return apiClient.post(TICKETS_ENDPOINT, fields);
  }

  const formData = new FormData();

  // Append ticket fields as a JSON blob named "ticket" (matches the
  // backend's @RequestPart("ticket") parameter).
  formData.append(
    "ticket",
    new Blob([JSON.stringify(fields)], { type: "application/json" })
  );

  files.forEach((file) => formData.append("files", file));

  return apiClient.postForm(TICKETS_ENDPOINT, formData);
}

/**
 * Update the status of a ticket in-place.
 *
 * Uses `PUT /tickets/{id}` (AGENT + ADMIN) with the full ticket body.
 *
 * @param {object} ticket    - The current ticket object from state.
 * @param {string} newStatus - One of the valid Status enum values.
 * @returns {Promise<TicketResponse>}
 */
export function updateTicketStatus(ticket, newStatus) {
  return apiClient.put(`${TICKETS_ENDPOINT}/${ticket.id}`, {
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: newStatus,
    categoryId: ticket.categoryId,
    assignedTo: ticket.assignedTo ?? null,
  });
}

/**
 * Update a ticket.
 * Uses `PUT /tickets/{id}` (AGENT + ADMIN).
 *
 * @param {object} ticket
 * @param {object} updatedFields
 * @returns {Promise<TicketResponse>}
 */
export function updateTicket(ticket, updatedFields) {
  return apiClient.put(`${TICKETS_ENDPOINT}/${ticket.id}`, {
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    categoryId: ticket.categoryId,
    assignedTo: ticket.assignedTo ?? null,
    ...updatedFields,
  });
}

/**
 * Assign a ticket to an agent via the full update endpoint.
 *
 * Uses `PUT /tickets/{id}` (AGENT + ADMIN) — the agent-accessible path.
 * The ADMIN-only `PATCH /tickets/{id}/assign` endpoint is separate.
 *
 * @param {object} ticket       - The current ticket object from state.
 * @param {string|null} agentId - UUID of the agent to assign, or null to unassign.
 * @returns {Promise<TicketResponse>}
 */
export function assignTicketToAgent(ticket, agentId) {
  return apiClient.put(`${TICKETS_ENDPOINT}/${ticket.id}`, {
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    categoryId: ticket.categoryId,
    assignedTo: agentId ?? null,
  });
}

/** Fetch comments for a single ticket. */
export function fetchTicketComments(ticketId) {
  return apiClient.get(`${TICKETS_ENDPOINT}/${ticketId}/comments`);
}

/** Post a new comment (or reply) on a ticket. */
export function createTicketComment(ticketId, commentData) {
  return apiClient.post(`${TICKETS_ENDPOINT}/${ticketId}/comments`, commentData);
}

/** Fetch activity timeline/audit log for a single ticket. */
export function fetchTicketActivities(ticketId) {
  return apiClient.get(`${TICKETS_ENDPOINT}/${ticketId}/activities`);
}