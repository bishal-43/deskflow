import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LuTicket,
  LuPlus,
  LuSettings,
  LuUsers,
  LuChartColumn,
  LuActivity,
  LuTrendingUp,
  LuUser,
  LuTrophy,
  LuShieldCheck,
} from "react-icons/lu";

import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import apiClient from "@/services/apiClient";

import "./Sidebar.css";

/**
 * ROLE_NAV_ITEMS
 * Mapping roles to their navigation lists.
 */
const ROLE_NAV_ITEMS = {
  EMPLOYEE: [
    { to: ROUTES.EMPLOYEE_DASHBOARD, label: "My Tickets", icon: LuTicket },
    { to: ROUTES.EMPLOYEE_NEW_TICKET, label: "New Ticket", icon: LuPlus },
  ],
  AGENT: [
    { to: ROUTES.AGENT_DASHBOARD, label: "Team Queue", icon: LuTicket, showCount: true },
    { to: ROUTES.AGENT_MY_TICKETS, label: "My Tickets", icon: LuUser },
    { to: ROUTES.AGENT_LEADERBOARD, label: "Leaderboard", icon: LuTrophy },
    { to: ROUTES.AGENT_ANALYTICS, label: "Analytics", icon: LuTrendingUp },
  ],
  ADMIN: [
    { to: ROUTES.ADMIN_DASHBOARD, label: "Admin Dashboard", icon: LuShieldCheck },
    { to: ROUTES.ADMIN_CONFIG, label: "SLA & Routing", icon: LuSettings },
    { to: ROUTES.ADMIN_TEAMS, label: "Teams & Agents", icon: LuUsers },
    { to: ROUTES.ADMIN_OPS, label: "Support Ops", icon: LuChartColumn },
    { to: ROUTES.ADMIN_TICKETS, label: "Tickets", icon: LuTicket },
    { to: ROUTES.ADMIN_PERFORMANCE, label: "Agent Performance", icon: LuActivity },
    { to: ROUTES.ADMIN_EXECUTIVE, label: "Executive Summary", icon: LuTrendingUp },
  ],
};

export default function Sidebar() {
  const { role } = useAuth();
  const visibleItems = ROLE_NAV_ITEMS[role] || [];

  // Query open tickets count for Agent role badge
  const { data: queueTickets = [] } = useQuery({
    queryKey: ["agent", "queue"],
    queryFn: () => apiClient.get("/agent/tickets/queue"),
    enabled: role === "AGENT",
    retry: false,
    refetchInterval: 10000, // refresh count occasionally
  });

  const openQueueCount = queueTickets.filter((t) => t.status !== "Resolved").length;

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <h1>
          DeskFlow <span className="sidebar__logo-version">v0.2</span>
        </h1>
      </div>

      {role && (
        <div className="sidebar__role-container">
          <span className="sidebar__role-badge">{role}</span>
        </div>
      )}

      <nav className="sidebar__nav">
        {visibleItems.map(({ to, label, icon: Icon, showCount }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              isActive ? "sidebar__link sidebar__link--active" : "sidebar__link"
            }
          >
            <Icon className="sidebar__link-icon" aria-hidden="true" />
            <span>{label}</span>
            {showCount && openQueueCount > 0 && (
              <span className="sidebar__link-badge" aria-label={`${openQueueCount} open tickets`}>
                {openQueueCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
