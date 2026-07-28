import { NavLink } from "react-router-dom";
import {
  LuLayoutDashboard,
  LuUserCog,
  LuShieldCheck,
  LuTicket,
  LuUsers,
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
    { to: ROUTES.EMPLOYEE_DASHBOARD, label: "Employee", icon: LuLayoutDashboard },
    { to: ROUTES.TICKETS, label: "Tickets", icon: LuTicket },
  ],
  agent: [
    { to: ROUTES.AGENT_TEAM_QUEUE, label: "Team Queue", icon: LuUsers },
    { to: ROUTES.AGENT_DASHBOARD, label: "My Tickets", icon: LuUserCog },
    { to: ROUTES.TICKETS, label: "Tickets", icon: LuTicket },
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
export default function Sidebar() {
  const { role } = useAuth();
  const navItems = NAV_ITEMS_BY_ROLE[role] || [];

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
  );
}
