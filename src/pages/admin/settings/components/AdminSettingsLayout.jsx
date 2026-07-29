import { Outlet } from "react-router-dom";
import "./AdminSettingsLayout.css";

export default function AdminSettingsLayout() {
  return (
    <div className="admin-settings-layout">
      <div className="admin-settings-layout__container">
        <main className="admin-settings-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
