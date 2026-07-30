import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import Container from "@/components/common/Container";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import "./MainLayout.css";

export default function MainLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen((prev) => !prev);
  };

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="layout">
      <Sidebar isOpen={isMobileSidebarOpen} onClose={closeMobileSidebar} />

      <div className="layout__main">
        <Header
          onToggleSidebar={toggleMobileSidebar}
          isSidebarOpen={isMobileSidebarOpen}
        />

        <Container>
          {/* ErrorBoundary ensures a page-level crash never unmounts the
              sidebar or header — the user always sees a recoverable error
              card rather than a blank screen. */}
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </Container>
      </div>
    </div>
  );
}
