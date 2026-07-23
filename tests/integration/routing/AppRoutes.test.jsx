import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AppRoutes from "@/routes/AppRoutes";

describe("AppRoutes Routing Integration", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders RoleSelection on root path", async () => {
    render(<AppRoutes />, { initialEntries: ["/"] });
    expect(screen.getByText("Select your role to continue")).toBeInTheDocument();
  });

  it("allows access to Admin Dashboard if role is ADMIN", async () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(<AppRoutes />, { initialEntries: ["/admin/dashboard"] });

    await waitFor(() => {
      expect(screen.queryByText("Loading dashboard...")).not.toBeInTheDocument();
    });

    expect(screen.getByRole("heading", { name: "Admin Dashboard" })).toBeInTheDocument();
    expect(screen.queryByText("Access Forbidden")).not.toBeInTheDocument();
  });

  it("denies access to Admin Dashboard and renders Unauthorized page if role is EMPLOYEE", async () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    render(<AppRoutes />, { initialEntries: ["/admin/dashboard"] });

    // Since role is EMPLOYEE and requiredRole is ADMIN, RoleGuard should immediately render Unauthorized
    expect(screen.getByText("Access Forbidden")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin Dashboard" })).not.toBeInTheDocument();
  });

  it("renders NotFound page for unknown routes and redirects on click", async () => {
    const { user } = render(<AppRoutes />, { initialEntries: ["/some-random-broken-path"] });
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText(/the page you are looking for does not exist/i)).toBeInTheDocument();

    const backBtn = screen.getByRole("button", { name: /back to home/i });
    await user.click(backBtn);
    expect(screen.getByText("Select your role to continue")).toBeInTheDocument();
  });
});
