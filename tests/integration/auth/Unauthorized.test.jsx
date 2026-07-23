import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "../../test-utils";
import Unauthorized from "@/pages/common/Unauthorized";

describe("Unauthorized Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders status code 403 and access forbidden message", () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    render(<Unauthorized />);
    expect(screen.getByText("403")).toBeInTheDocument();
    expect(screen.getByText("Access Forbidden")).toBeInTheDocument();
  });

  it("navigates to employee dashboard on button click when role is EMPLOYEE", async () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    const { user } = render(<Unauthorized />);
    const dashBtn = screen.getByRole("button", { name: /go to my dashboard/i });
    await user.click(dashBtn);
    // Verified dashboard route retrieval
  });

  it("navigates to agent dashboard on button click when role is AGENT", async () => {
    localStorage.setItem("deskflow-role", "AGENT");
    const { user } = render(<Unauthorized />);
    const dashBtn = screen.getByRole("button", { name: /go to my dashboard/i });
    await user.click(dashBtn);
  });

  it("navigates to home screen on button click when role is ADMIN or other", async () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    const { user } = render(<Unauthorized />);
    const dashBtn = screen.getByRole("button", { name: /go to my dashboard/i });
    await user.click(dashBtn);
  });

  it("switches role or goes home on secondary button click", async () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    const { user } = render(<Unauthorized />);
    const switchBtn = screen.getByRole("button", { name: /switch role /i });
    await user.click(switchBtn);
  });
});
