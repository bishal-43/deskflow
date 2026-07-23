import { NavLink } from "react-router-dom";
import {
  LuLayoutDashboard,
  LuUserCog,
  LuShieldCheck,
  LuHouse,
  LuSettings,
} from "react-icons/lu";

import { ROUTES } from "@/constants/routes";
import { useConfig } from "@/context/ConfigContext";

import "./Sidebar.css";

/**
 * Sidebar
 *
 * Primary application navigation shown inside `MainLayout`.
 * Highlights the active route via `NavLink`'s `isActive` state.
 *
 * @example
 * <Sidebar />
 */
export default function Sidebar() {
  const { role } = useConfig();

  // Dynamically build navigation links based on current role
  const navItems = [
    { to: ROUTES.HOME, label: "Home", icon: LuHouse },
    ...(role === "EMPLOYEE"
      ? [{ to: ROUTES.EMPLOYEE_DASHBOARD, label: "Employee Dashboard", icon: LuLayoutDashboard }]
      : []),
    ...(role === "AGENT"
      ? [{ to: ROUTES.AGENT_DASHBOARD, label: "Agent Dashboard", icon: LuUserCog }]
      : []),
    ...(role === "ADMIN"
      ? [
          { to: ROUTES.ADMIN_DASHBOARD, label: "Admin Dashboard", icon: LuShieldCheck },
          { to: ROUTES.ADMIN_CONFIG, label: "Configuration", icon: LuSettings },
        ]
      : []),
  ];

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
            end={to === ROUTES.HOME}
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
