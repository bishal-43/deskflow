import { useState } from "react";
import { Outlet } from "react-router-dom";
import { LuMenu } from "react-icons/lu";
import AdminSettingsSidebar from "./AdminSettingsSidebar";
import "./AdminSettingsLayout.css";

export default function AdminSettingsLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="admin-settings-layout">
      {/* Settings Mobile Header */}
      <div className="admin-settings-layout__mobile-header">
        <button
          type="button"
          className="admin-settings-layout__menu-toggle"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open Settings Menu"
        >
          <LuMenu size={20} />
          <span>Settings Menu</span>
        </button>
      </div>

      <div className="admin-settings-layout__container">
        <AdminSettingsSidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
          isMobileOpen={isMobileOpen}
          onToggleMobile={setIsMobileOpen}
        />

        <main className="admin-settings-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
