/**
 * ticketService
 *
 * Data layer for the `ticket` resource. All functions call the real
 * backend via `apiClient`. See `apiClient` for base URL configuration,
 * authentication, and error normalisation.
 */

import apiClient from "@/services/apiClient";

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

/**
 * Fetch all comments for a ticket.
 * Calls `GET /tickets/{id}/comments`.
 *
 * @param {string} ticketId
 * @returns {Promise<CommentResponse[]>}
 */
export function fetchTicketComments(ticketId) {
  return apiClient.get(`${TICKETS_ENDPOINT}/${ticketId}/comments`);
}

/**
 * Post a new comment (or reply) on a ticket.
 * Calls `POST /tickets/{id}/comments`.
 *
 * @param {string} ticketId
 * @param {{ content: string, parentId?: string, userId?: string }} payload
 * @returns {Promise<CommentResponse>}
 */
export function createTicketComment(ticketId, payload) {
  return apiClient.post(`${TICKETS_ENDPOINT}/${ticketId}/comments`, payload);
}

/**
 * Fetch the activity timeline for a ticket.
 * Calls `GET /tickets/{id}/activities`.
 *
 * @param {string} ticketId
 * @returns {Promise<ActivityResponse[]>}
 */
export function fetchTicketActivities(ticketId) {
  return apiClient.get(`${TICKETS_ENDPOINT}/${ticketId}/activities`);
}
