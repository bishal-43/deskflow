import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import {
  LuUserCog,
  LuTicket,
  LuUsers,
  LuClock,
  LuSettings,
  LuTrendingUp,
  LuX,
  LuCirclePlus,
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
    { to: ROUTES.TICKET_NEW, label: "New Ticket", icon: LuCirclePlus },
  ],
  agent: [
    { to: ROUTES.AGENT_TEAM_QUEUE, label: "Team Queue", icon: LuUsers },
    { to: ROUTES.AGENT_DASHBOARD, label: "My Tickets", icon: LuUserCog },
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
export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { role } = useAuth();
  const navItems = NAV_ITEMS_BY_ROLE[role] || [];

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "sidebar-backdrop--visible" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside id="sidebar" className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <h1>DeskFlow</h1>
          </div>
          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <LuX size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                isActive ? "sidebar__link sidebar__link--active" : "sidebar__link"
              }
            >
              <Icon className="sidebar__link-icon" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
};
