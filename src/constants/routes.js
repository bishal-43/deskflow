export const ROUTES = {
  // Public
  HOME: "/",
  LOGIN: "/login",

  // Employee
  EMPLOYEE_DASHBOARD: "/employee/dashboard",
  EMPLOYEE_NEW_TICKET: "/employee/new-ticket",

  // Agent
  AGENT_DASHBOARD: "/agent/dashboard",
  AGENT_MY_TICKETS: "/agent/tickets",
  AGENT_LEADERBOARD: "/agent/leaderboard",
  AGENT_ANALYTICS: "/agent/analytics",

  // Admin
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_CONFIG: "/admin/config",
  ADMIN_TEAMS: "/admin/teams",
  ADMIN_OPS: "/admin/ops",
  ADMIN_PERFORMANCE: "/admin/performance",
  ADMIN_EXECUTIVE: "/admin/executive",
  ADMIN_TICKETS: "/admin/tickets",
  ADMIN_TICKET_DETAIL: "/admin/tickets/:ticketId",

  // Common
  NOT_FOUND: "*",
};