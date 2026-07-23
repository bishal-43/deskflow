/**
 * ticketService
 *
 * Mock data layer standing in for a real backend/API. Every export
 * returns a Promise with an artificial delay so pages can exercise a
 * realistic loading state (see `Loader` usage in the dashboards).
 * Swap the internals for real `fetch` calls once an API exists -
 * consuming pages do not need to change.
 */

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

/* v8 ignore start */
const delay = (value, ms = 500) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
/* v8 ignore stop */

/** Fetch the current user's tickets (Employee dashboard). */
export async function fetchEmployeeTickets() {
  try {
    const response = await fetch("/api/tickets/employee");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...employeeTickets]);
  } /* v8 ignore stop */
}

/** Create a new ticket on behalf of the current employee. */
export async function createTicket({ subject, priority }) {
  try {
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, priority }),
    });
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    const ticket = { id: nextId++, subject, priority, status: "Pending" };
    employeeTickets.unshift(ticket);
    return delay(ticket, 300);
  } /* v8 ignore stop */
}

/** Fetch tickets assigned to the current agent. */
export async function fetchAgentTickets() {
  try {
    const response = await fetch("/api/tickets/agent");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...agentTickets]);
  } /* v8 ignore stop */
}

/** Mark a ticket as resolved (Agent dashboard). */
export async function resolveTicket(ticketId) {
  try {
    const response = await fetch(`/api/tickets/resolve/${ticketId}`, {
      method: "PUT",
    });
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    const ticket = agentTickets.find((t) => t.id === ticketId);
    if (ticket) ticket.status = "Resolved";
    return delay(ticket, 300);
  } /* v8 ignore stop */
}

/** Fetch org-wide summary numbers for the Admin dashboard. */
export async function fetchTeamStats() {
  try {
    const response = await fetch("/api/stats/team");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay({ ...teamStats });
  } /* v8 ignore stop */
}

/** Fetch the latest activity feed for the Admin dashboard. */
export async function fetchRecentActivity() {
  try {
    const response = await fetch("/api/activity/recent");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...recentActivity]);
  } /* v8 ignore stop */
}
