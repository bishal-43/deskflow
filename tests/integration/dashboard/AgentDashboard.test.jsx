import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AgentDashboard from "@/pages/agent/Dashboard";

describe("AgentDashboard Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("deskflow-role", "AGENT");
  });

  it("loads and lists assigned agent tickets and SLA guidelines", async () => {
    render(<AgentDashboard />);
    expect(screen.getByText("Loading assigned tickets...")).toBeInTheDocument();
    
    // SLA headers
    expect(screen.getByText("Active SLA Guidelines")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText("Loading assigned tickets...")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Password reset for M. Rao")).toBeInTheDocument();
    expect(screen.getByText("Printer not detected")).toBeInTheDocument();
  });

  it("filters tickets list by status dropdown selection", async () => {
    const { user } = render(<AgentDashboard />);
    await waitFor(() => expect(screen.queryByText("Loading assigned tickets...")).not.toBeInTheDocument());

    const filterSelect = screen.getByLabelText(/filter by status/i);
    // Select "Open" (Password reset is Open, Printer is In Progress)
    await user.selectOptions(filterSelect, "Open");

    expect(screen.getByText("Password reset for M. Rao")).toBeInTheDocument();
    expect(screen.queryByText("Printer not detected")).not.toBeInTheDocument();

    // Reset filter
    await user.selectOptions(filterSelect, ""); // All
    expect(screen.getByText("Printer not detected")).toBeInTheDocument();
  });

  it("resolves a ticket when mark resolved is clicked", async () => {
    const { user } = render(<AgentDashboard />);
    await waitFor(() => expect(screen.queryByText("Loading assigned tickets...")).not.toBeInTheDocument());

    // Resolve "Password reset for M. Rao" (row index/id 101)
    const resolveBtns = screen.getAllByRole("button", { name: /mark resolved/i });
    expect(resolveBtns.length).toBeGreaterThan(0);

    await user.click(resolveBtns[0]);

    await waitFor(() => {
      // Check that the resolve button for that row is gone (since resolved status hides it)
      expect(screen.queryAllByRole("button", { name: /mark resolved/i }).length).toBe(resolveBtns.length - 1);
    });
  });
});
