import { LuMoon, LuSun, LuMenu, LuBell } from "react-icons/lu";
import PropTypes from "prop-types";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import "./Header.css";

export default function Header({ onToggleSidebar = () => {}, isSidebarOpen = false }) {
  const { theme, toggleTheme } = useTheme();
  const { role } = useAuth();

  // Employees have search/filter controls in the page itself — no title needed
  const showTitle = role !== "employee";

  return (
    <header className="header">
      <div className="header__left">
        <button
          type="button"
          className="header__menu-btn"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
          aria-expanded={isSidebarOpen}
          aria-controls="sidebar"
          title={isSidebarOpen ? "Close menu" : "Open menu"}
        >
          <LuMenu size={20} aria-hidden="true" />
        </button>

        {showTitle && <h2 className="header__title">DeskFlow</h2>}
      </div>

      <div className="header__right">
        <button
          type="button"
          className="header__notification-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <LuBell size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="header__theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <LuMoon size={18} aria-hidden="true" /> : <LuSun size={18} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func,
  isSidebarOpen: PropTypes.bool,
};

