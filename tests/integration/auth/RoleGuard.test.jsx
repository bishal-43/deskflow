import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "../../test-utils";
import RoleGuard from "@/components/common/RoleGuard";

describe("RoleGuard Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders protected child content when user role matches requiredRole", () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(
      <RoleGuard requiredRole="ADMIN">
        <div data-testid="protected">Secret Admin View</div>
      </RoleGuard>
    );
    expect(screen.getByTestId("protected")).toBeInTheDocument();
    expect(screen.queryByText(/Access Forbidden/i)).not.toBeInTheDocument();
  });

  it("renders Unauthorized component when user role does not match requiredRole", () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    render(
      <RoleGuard requiredRole="ADMIN">
        <div data-testid="protected">Secret Admin View</div>
      </RoleGuard>
    );
    expect(screen.queryByTestId("protected")).not.toBeInTheDocument();
    expect(screen.getByText("Access Forbidden")).toBeInTheDocument();
    expect(screen.getByText(/You do not have the required permissions/i)).toBeInTheDocument();
  });
});
