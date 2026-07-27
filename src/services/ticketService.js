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

let nextId = 4;

const employeeTickets = [
  { id: 1, subject: "Laptop screen flickering", priority: "high", status: "In Progress" },
  { id: 2, subject: "Access request: Design folder", priority: "low", status: "Pending" },
  { id: 3, subject: "VPN connection drops", priority: "medium", status: "Resolved" },
];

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
export function fetchEmployeeTickets() {
  return delay([...employeeTickets]);
}

/** Create a new ticket on behalf of the current employee. */
export function createTicket({ subject, priority }) {
  const ticket = { id: nextId++, subject, priority, status: "Pending" };
  employeeTickets.unshift(ticket);
  return delay(ticket, 300);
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
 * Normalizes the backend's `PageResponse<TicketResponse>` shape
 * (DeskFlow API Documentation v1.2, section 2B) into a consistent
 * shape for the Ticket Queue UI. Also tolerates a plain array or the
 * more common Spring Data field names (`content`/`number`), in case
 * the deployed API drifts from the doc.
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
 * Fetch a page of tickets from the backend. Params match the
 * documented `GET /tickets` contract exactly: `page`, `size`,
 * `search`, `status`, `priority`, `category` (UUID), `assignee`
 * (UUID), `sortBy`, `sortDir`. Pagination, search, filtering, and
 * sorting are always server-side - nothing here happens on the
 * client.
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
 * Submit a new ticket, optionally with file attachments.
 *
 * Sends as multipart/form-data when files are present (required by
 * the backend for attachment upload), or plain JSON otherwise.
 *
 * @param {{ title, description, priority, categoryId, createdBy }} fields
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

  files.forEach((file) => formData.append("attachments", file));

  return apiClient.postForm(TICKETS_ENDPOINT, formData);
}
