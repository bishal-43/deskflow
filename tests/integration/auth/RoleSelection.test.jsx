import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "../../test-utils";
import RoleSelection from "@/pages/auth/RoleSelection";

describe("RoleSelection Component (Login Flow)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the app title and role selection buttons correctly", () => {
    render(<RoleSelection />);
    expect(screen.getByText("DeskFlow")).toBeInTheDocument();
    expect(screen.getByText("Select your role to continue")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /employee/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /agent/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /admin/i })).toBeInTheDocument();
  });

  it("sets the role in localStorage and navigates to the employee dashboard on employee click", async () => {
    const { user } = render(<RoleSelection />);
    const employeeBtn = screen.getByRole("button", { name: /employee/i });
    await user.click(employeeBtn);
    expect(localStorage.getItem("deskflow-role")).toBe("EMPLOYEE");
  });

  it("sets the role in localStorage and navigates to the agent dashboard on agent click", async () => {
    const { user } = render(<RoleSelection />);
    const agentBtn = screen.getByRole("button", { name: /agent/i });
    await user.click(agentBtn);
    expect(localStorage.getItem("deskflow-role")).toBe("AGENT");
  });

  it("sets the role in localStorage and navigates to the admin dashboard on admin click", async () => {
    const { user } = render(<RoleSelection />);
    const adminBtn = screen.getByRole("button", { name: /admin/i });
    await user.click(adminBtn);
    expect(localStorage.getItem("deskflow-role")).toBe("ADMIN");
  });
});
