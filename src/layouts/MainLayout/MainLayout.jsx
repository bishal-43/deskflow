import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import Container from "@/components/common/Container";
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
          <Outlet />
        </Container>
      </div>
    </div>
  );
}
