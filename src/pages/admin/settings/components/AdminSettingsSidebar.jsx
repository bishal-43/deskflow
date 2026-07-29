import { NavLink, useLocation } from "react-router-dom";
import { LuChevronLeft, LuChevronRight, LuMenu, LuX } from "react-icons/lu";
import { adminSettingsMenu } from "../config/adminSettingsMenu";
import "./AdminSettingsSidebar.css";

export default function AdminSettingsSidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onToggleMobile,
}) {
  const location = useLocation();

  const handleLinkClick = () => {
    if (isMobileOpen && onToggleMobile) {
      onToggleMobile(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="admin-settings-sidebar__overlay"
          onClick={() => onToggleMobile(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`admin-settings-sidebar ${
          isCollapsed ? "admin-settings-sidebar--collapsed" : ""
        } ${isMobileOpen ? "admin-settings-sidebar--mobile-open" : ""}`}
      >
        <div className="admin-settings-sidebar__header">
          <span className="admin-settings-sidebar__title">ADMIN SETTINGS</span>
          
          {/* Mobile Close Button */}
          <button
            type="button"
            className="admin-settings-sidebar__mobile-close"
            onClick={() => onToggleMobile(false)}
            aria-label="Close Settings Menu"
          >
            <LuX size={20} />
          </button>
        </div>

        <nav className="admin-settings-sidebar__nav">
          {adminSettingsMenu.map(({ title, icon: Icon, path }) => {
            const fullPath = `/admin/settings/${path}`;
            const isActive = location.pathname.startsWith(fullPath);

            return (
              <NavLink
                key={path}
                to={path}
                onClick={handleLinkClick}
                className={
                  isActive
                    ? "admin-settings-sidebar__link admin-settings-sidebar__link--active"
                    : "admin-settings-sidebar__link"
                }
                title={title}
              >
                <Icon className="admin-settings-sidebar__link-icon" aria-hidden="true" />
                <span className="admin-settings-sidebar__link-text">{title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse Button for Desktop/Tablet */}
        <button
          type="button"
          className="admin-settings-sidebar__toggle-btn"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand Settings Sidebar" : "Collapse Settings Sidebar"}
        >
          {isCollapsed ? <LuChevronRight size={18} /> : <LuChevronLeft size={18} />}
        </button>
      </aside>
    </>
  );
}
