import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Loader from "@/components/ui/Loader";
import "./AdminSettingsLayout.css";

export default function AdminSettingsLayout() {
  return (
    <div className="admin-settings-layout">
      <div className="admin-settings-layout__container">
        <main className="admin-settings-layout__content">
          <Suspense fallback={<Loader label="Loading settings page..." />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
