import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AppRoutes from "@/routes/AppRoutes";

describe("AppRoutes Routing Integration", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redirects root path to login page", async () => {
    render(<AppRoutes />, { initialEntries: ["/"] });
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
  });

  it("allows access to Admin Dashboard if role is ADMIN", async () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(<AppRoutes />, { initialEntries: ["/admin/dashboard"] });

    await waitFor(() => {
      expect(screen.queryByText("Loading dashboard...")).not.toBeInTheDocument();
    });

    expect(screen.getByRole("heading", { name: "Admin Dashboard" })).toBeInTheDocument();
  });

  it("denies access to Admin Dashboard and redirects to Employee Dashboard if role is EMPLOYEE", async () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    render(<AppRoutes />, { initialEntries: ["/admin/dashboard"] });

    // Since role is EMPLOYEE, ProtectedRoute redirects them to Home, which redirects to Login,
    // which then redirects them to Employee Dashboard because they are already authenticated.
    await waitFor(() => {
      expect(screen.getByText("Employee Dashboard")).toBeInTheDocument();
    });
    expect(screen.queryByRole("heading", { name: "Admin Dashboard" })).not.toBeInTheDocument();
  });

  it("renders NotFound page for unknown routes and redirects on click", async () => {
    const { user } = render(<AppRoutes />, { initialEntries: ["/some-random-broken-path"] });
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText(/the page you are looking for does not exist/i)).toBeInTheDocument();

    const backBtn = screen.getByRole("button", { name: /back to home/i });
    await user.click(backBtn);
    
    // Clicking back to home redirects to / which redirects to /login (renders Welcome Back)
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
  });
});
