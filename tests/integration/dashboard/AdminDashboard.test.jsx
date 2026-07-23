import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AdminDashboard from "@/pages/admin/Dashboard";
import { server } from "../../mocks/server";

describe("AdminDashboard Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("deskflow-role", "ADMIN");
  });

  it("loads and renders stats, activity feed and routing configurations", async () => {
    render(<AdminDashboard />);
    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText("Loading dashboard...")).not.toBeInTheDocument();
    });

    // Verify stats cards
    expect(screen.getByText("Total tickets")).toBeInTheDocument();
    expect(screen.getByText("128")).toBeInTheDocument();
    expect(screen.getByText("Open tickets")).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("Active agents")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();

    // Verify Routing Rules summary
    expect(screen.getByText("System Routing & SLA Rules Summary")).toBeInTheDocument();
    expect(screen.getByText("3 Active")).toBeInTheDocument(); // 3 categories in mockData

    // Verify recent activity table
    expect(screen.getByText("Team member")).toBeInTheDocument();
    expect(screen.getByText("Priya Nair")).toBeInTheDocument();
    expect(screen.getByText("Resolved ticket #98")).toBeInTheDocument();
  });

  it("renders pluralized hours and default policy version status when values differ", async () => {
    const { http, HttpResponse } = await import("msw");
    server.use(
      http.get("/api/admin/config", () => {
        return HttpResponse.json({
          slas: [
            { priority: "Critical", firstResponseTime: 2, resolutionTime: 8, escalationTime: 4, autoEscalation: true, status: "Active" }
          ],
          categories: [],
          lastUpdated: "",
          updatedBy: "Admin"
        });
      })
    );

    render(<AdminDashboard />);
    await waitFor(() => {
      expect(screen.queryByText("Loading dashboard...")).not.toBeInTheDocument();
    });

    expect(screen.getByText("2 Hours")).toBeInTheDocument();
    expect(screen.getByText("Synced (default)")).toBeInTheDocument();
  });
});
