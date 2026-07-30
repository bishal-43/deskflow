/**
 * Static fixture data shared across all E2E test suites.
 *
 * Credentials map to the seeded test database users.
 * Do NOT commit real secrets — use environment variables for CI.
 */

export const USERS = {
  admin: {
    email: process.env.E2E_ADMIN_EMAIL ?? "admin@deskflow.com",
    password: process.env.E2E_ADMIN_PASSWORD ?? "SecurePassword@123",
    role: "admin",
    name: "System admin",
  },
  agent: {
    email: process.env.E2E_AGENT_EMAIL ?? "sakshi@deskflow.com",
    password: process.env.E2E_AGENT_PASSWORD ?? "SecurePassword@123",
    role: "agent",
    name: "Sakshi Singh",
  },
  employee: {
    email: process.env.E2E_EMPLOYEE_EMAIL ?? "ramesh@deskflow.com",
    password: process.env.E2E_EMPLOYEE_PASSWORD ?? "SecurePassword@123",
    role: "employee",
    name: "ramesh kumar",
  },
};

/** Route paths duplicated here so tests don't import from src/ */
export const ROUTES = {
  LOGIN: "/login",
  EMPLOYEE_DASHBOARD: "/employee/dashboard",
  AGENT_TEAM_QUEUE: "/agent/team-queue",
  AGENT_DASHBOARD: "/agent/my-tickets",
  ADMIN_SLA_ROUTING: "/admin/settings/sla-routing",
  ADMIN_TEAMS_AGENTS: "/admin/settings/teams-agents",
  ADMIN_SUPPORT_OPS: "/admin/settings/support-ops",
  ADMIN_AGENT_PERFORMANCE: "/admin/settings/agent-performance",
  ADMIN_EXECUTIVE_SUMMARY: "/admin/settings/executive-summary",
  TICKETS: "/tickets",
  TICKET_DETAIL: (id) => `/tickets/${id}`,
};

/** Role → expected landing path after login */
export const DASHBOARD_BY_ROLE = {
  admin: ROUTES.ADMIN_SLA_ROUTING,
  agent: ROUTES.AGENT_TEAM_QUEUE,
  employee: ROUTES.EMPLOYEE_DASHBOARD,
};

/** Sidebar navigation labels per role — must match Sidebar.jsx NAV_ITEMS_BY_ROLE */
export const SIDEBAR_LINKS_BY_ROLE = {
  employee: ["My Tickets", "New Ticket"],
  agent: ["Team Queue", "My Tickets"],
  admin: [
    "SLA & Routing",
    "Teams & Agents",
    "Support Ops",
    "Agent Performance",
    "Executive Summary",
  ],
};

export const MOCK_TICKETS = [
  {
    id: "tkt-001",
    title: "Cannot access internal VPN",
    description: "I am getting timeout when trying to connect to the corporate VPN.",
    status: "OPEN",
    priority: "HIGH",
    category: "TECHNICAL",
  },
  {
    id: "tkt-002",
    title: "Request for payroll invoice copy",
    description: "Please share the invoice copy for June payroll.",
    status: "RESOLVED",
    priority: "LOW",
    category: "FINANCE",
  },
];
