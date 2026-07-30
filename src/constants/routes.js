export const ROUTES = {
  // Public
  HOME: "/",
  LOGIN: "/login",

  // Employee
  EMPLOYEE_DASHBOARD: "/employee/dashboard",

  // Agent
  AGENT_DASHBOARD: "/agent/my-tickets",
  AGENT_TEAM_QUEUE: "/agent/team-queue",

  // Admin
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_SETTINGS_SLA_ROUTING: "/admin/settings/sla-routing",
  ADMIN_SETTINGS_TEAMS_AGENTS: "/admin/settings/teams-agents",
  ADMIN_SETTINGS_SUPPORT_OPS: "/admin/settings/support-ops",
  ADMIN_SETTINGS_AGENT_PERFORMANCE: "/admin/settings/agent-performance",
  ADMIN_SETTINGS_EXECUTIVE_SUMMARY: "/admin/settings/executive-summary",

  // Tickets
  TICKETS: "/tickets",
  TICKET_NEW: "/tickets/new",
  TICKET_DETAIL: "/tickets/:id",

  // Common
  NOT_FOUND: "*",
};
