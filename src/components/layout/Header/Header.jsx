import { LuMoon, LuSun, LuMenu, LuBell } from "react-icons/lu";
import PropTypes from "prop-types";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import NotificationPanel from "@/components/layout/NotificationPanel/NotificationPanel";
import "./Header.css";

export default function Header({ onToggleSidebar = () => {}, isSidebarOpen = false }) {
  const { theme, toggleTheme } = useTheme();
  const { role } = useAuth();
  const {
    unreadCount,
    notifications,
    isLoadingList,
    listError,
    isOpen: isPanelOpen,
    toggle: togglePanel,
    close: closePanel,
    markAsRead,
    markAllRead,
  } = useNotifications();

  // Employees have search/filter controls in the page itself — no title needed
  const showTitle = role !== "employee";

  // Badge label: cap display at 99+ for large counts
  const badgeLabel =
    unreadCount > 0
      ? unreadCount > 99
        ? "99+"
        : String(unreadCount)
      : null;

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
        {/* Notification button + panel wrapper */}
        <div className="header__notif-wrapper">
          <button
            type="button"
            className="header__notification-btn"
            onClick={togglePanel}
            aria-label={
              unreadCount > 0
                ? `Notifications — ${unreadCount} unread`
                : "Notifications"
            }
            aria-expanded={isPanelOpen}
            aria-haspopup="dialog"
            title="Notifications"
          >
            <LuBell size={18} aria-hidden="true" />
            {badgeLabel && (
              <span className="header__notif-badge" aria-hidden="true">
                {badgeLabel}
              </span>
            )}
          </button>

          <NotificationPanel
            isOpen={isPanelOpen}
            notifications={notifications}
            isLoading={isLoadingList}
            error={listError}
            unreadCount={unreadCount}
            onClose={closePanel}
            onMarkAsRead={markAsRead}
            onMarkAllRead={markAllRead}
          />
        </div>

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
