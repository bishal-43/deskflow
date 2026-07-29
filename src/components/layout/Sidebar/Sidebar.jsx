import { NavLink, useLocation } from "react-router-dom";
import {
  LuUserCog,
  LuTicket,
  LuPlus,
  LuClock,
  LuUsers,
  LuSettings,
  LuTrendingUp,
  LuLayoutDashboard,
} from "react-icons/lu";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import "./Sidebar.css";

/**
 * NAV_ITEMS_BY_ROLE
 * Maps each role to its permitted navigation items.
 */
const NAV_ITEMS_BY_ROLE = {
  employee: [
    { to: ROUTES.EMPLOYEE_DASHBOARD, label: "My Tickets", icon: LuTicket },
    { to: `${ROUTES.EMPLOYEE_DASHBOARD}?tab=new-ticket`, label: "New Ticket", icon: LuPlus },
  ],
  agent: [
    { to: ROUTES.AGENT_DASHBOARD, label: "Agent", icon: LuUserCog },
  ],
  admin: [
    { to: ROUTES.ADMIN_SETTINGS_SLA_ROUTING, label: "SLA & Routing", icon: LuClock },
    { to: ROUTES.ADMIN_SETTINGS_TEAMS_AGENTS, label: "Teams & Agents", icon: LuUsers },
    { to: ROUTES.ADMIN_SETTINGS_SUPPORT_OPS, label: "Support Ops", icon: LuSettings },
    { to: ROUTES.ADMIN_SETTINGS_AGENT_PERFORMANCE, label: "Agent Performance", icon: LuTrendingUp },
    { to: ROUTES.ADMIN_SETTINGS_EXECUTIVE_SUMMARY, label: "Executive Summary", icon: LuLayoutDashboard },
  ],
};

/**
 * Sidebar
 *
 * Primary application navigation shown inside `MainLayout`.
 * Filters links according to the authenticated user's role.
 */
export default function Sidebar() {
  const { role } = useAuth();
  const location = useLocation();
  const navItems = NAV_ITEMS_BY_ROLE[role] || [];
  const currentPath = location.pathname + location.search;

  const isLinkActive = (to) => {
    if (to.includes("?")) {
      return currentPath === to;
    }
    if (to === ROUTES.EMPLOYEE_DASHBOARD) {
      return location.pathname === to && !location.search.includes("tab=new-ticket");
    }
    if (to.startsWith("/admin/settings")) {
      return location.pathname.startsWith(to);
    }
    return location.pathname === to;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <h1>DeskFlow</h1>
      </div>

      <nav className="sidebar__nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={
              isLinkActive(to) ? "sidebar__link sidebar__link--active" : "sidebar__link"
            }
          >
            <Icon className="sidebar__link-icon" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
