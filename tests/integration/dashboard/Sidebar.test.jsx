import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "../../test-utils";
import Sidebar from "@/components/layout/Sidebar";

describe("Sidebar Navigation Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders Employee links when role is EMPLOYEE", () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /employee dashboard/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /agent dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /configuration/i })).not.toBeInTheDocument();
  });

  it("renders Agent links when role is AGENT", () => {
    localStorage.setItem("deskflow-role", "AGENT");
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /agent dashboard/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /employee dashboard/i })).not.toBeInTheDocument();
  });

  it("renders Admin links when role is ADMIN", () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /admin dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /configuration/i })).toBeInTheDocument();
  });
});
