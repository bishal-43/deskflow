import { useSearchParams } from "react-router-dom";
import { LuMoon, LuSun, LuLogOut, LuSearch, LuBell } from "react-icons/lu";

import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";

import "./Header.css";

/**
 * Header
 *
 * Top bar shown inside `MainLayout`. Hosts the global search bar,
 * notifications, light/dark theme toggle, and user initials avatar.
 */
export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, role, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";

  const handleSearchChange = (e) => {
    const value = e.target.value;
    if (value) {
      setSearchParams({ ...Object.fromEntries(searchParams.entries()), search: value });
    } else {
      const nextParams = Object.fromEntries(searchParams.entries());
      delete nextParams.search;
      setSearchParams(nextParams);
    }
  };

  const getRoleLabel = () => {
    if (!role) return "User";
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  // Get user initials for avatar
  const getUserInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <header className="header">
      <div className="header__left">
        <div className="header-search-container">
          <LuSearch className="header-search-icon" />
          <input
            type="text"
            className="input header-search-input"
            placeholder="Search tickets, requesters, or #ID..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      <div className="header__right">
        <button
          type="button"
          className="header__notification-btn"
          aria-label="Notifications"
        >
          <LuBell size={18} />
          <span className="header__notification-dot" />
        </button>

        <button
          type="button"
          className="header__theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <LuMoon size={18} /> : <LuSun size={18} />}
        </button>

        <span className="header__user">Welcome, {getRoleLabel()}</span>

        {user && (
          <>
            <div className="header__avatar" title={user.name}>
              {getUserInitials(user.name)}
            </div>

            <button
              type="button"
              className="header__logout"
              onClick={logout}
              aria-label="Logout"
              title="Logout"
            >
              <LuLogOut size={18} />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
