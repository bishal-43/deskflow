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
    expect(screen.getByRole("link", { name: /My Tickets/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /New Ticket/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Team Queue/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Admin Dashboard/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /SLA & Routing/i })).not.toBeInTheDocument();
  });

  it("renders Agent links when role is AGENT", () => {
    localStorage.setItem("deskflow-role", "AGENT");
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: /Team Queue/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /My Tickets/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Leaderboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Analytics/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Admin Dashboard/i })).not.toBeInTheDocument();
  });

  it("renders Admin links when role is ADMIN", () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: /Admin Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SLA & Routing/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Teams & Agents/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Support Ops/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tickets/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Agent Performance/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Executive Summary/i })).toBeInTheDocument();
  });
});
