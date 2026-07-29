import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import {
  LuLayoutDashboard,
  LuUserCog,
  LuShieldCheck,
  LuTicket,
  LuUsers,
  LuX,
  LuPlusCircle,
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
    { to: ROUTES.TICKETS, label: "New Ticket", icon: LuPlusCircle },
  ],
  agent: [
    { to: ROUTES.AGENT_TEAM_QUEUE, label: "Team Queue", icon: LuUsers },
    { to: ROUTES.AGENT_DASHBOARD, label: "My Tickets", icon: LuUserCog },
  ],
  admin: [
    { to: ROUTES.ADMIN_DASHBOARD, label: "Admin", icon: LuShieldCheck },
    { to: ROUTES.TICKETS, label: "Tickets", icon: LuTicket },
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
