import { LuMoon, LuSun, LuLogOut } from "react-icons/lu";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import "./Header.css";

/**
 * Header
 *
 * Top bar shown inside `MainLayout`. Hosts the app title, global theme toggle,
 * user badge, and logout actions.
 */
export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, role, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const displayRole = role ? role.charAt(0).toUpperCase() + role.slice(1) : "";

  return (
    <header className="header">
  <div className="header__left">
    <h2 className="header__title">DeskFlow</h2>
  </div>

  <div className="header__right">
    <button
      type="button"
      className="header__theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {theme === "light" ? <LuMoon size={18} aria-hidden="true" /> : <LuSun size={18} aria-hidden="true" />}
    </button>

    {user && (
      <div
        className="header__user-info"
        aria-label="User information"
      >
        <span className="header__user">
          Welcome, <strong>{user.name}</strong>
          <span className="header__role-badge">
            ({displayRole})
          </span>
        </span>

        <button
          type="button"
          className="header__logout-btn"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LuLogOut size={15} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    )}
  </div>
</header>
  );
}
