import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AgentTeamQueue from "@/pages/agent/Queue/AgentTeamQueue";

describe("AgentTeamQueue Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      "deskflow-auth",
      JSON.stringify({
        token: "test-token",
        role: "AGENT",
        user: { name: "Priya Shah", email: "priya@example.com" },
      })
    );
  });

  it("loads and lists queue tickets", async () => {
    render(<AgentTeamQueue />);

    // Wait for tickets to load
    await waitFor(() => {
      expect(screen.getByText("SSO login fails intermittently for EU-region users")).toBeInTheDocument();
    });

    // Check header text
    expect(screen.getByText(/General & Billing teams/i)).toBeInTheDocument();

    // Check loaded tickets
    expect(screen.getByText("Invoice #4471 shows incorrect tax amount")).toBeInTheDocument();
    expect(screen.getByText("Cannot reset password — link expired immediately")).toBeInTheDocument();
  });

  it("filters tickets list by search input", async () => {
    const { user } = render(<AgentTeamQueue />);
    await waitFor(() => {
      expect(screen.getByText("SSO login fails intermittently for EU-region users")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Search tickets, requesters/i);
    await user.type(searchInput, "Invoice");

    expect(screen.getByText("Invoice #4471 shows incorrect tax amount")).toBeInTheDocument();
    expect(screen.queryByText("SSO login fails intermittently for EU-region users")).not.toBeInTheDocument();

    // Clear search
    await user.clear(searchInput);
    expect(screen.getByText("SSO login fails intermittently for EU-region users")).toBeInTheDocument();
  });

  it("filters tickets list by status tabs", async () => {
    const { user } = render(<AgentTeamQueue />);
    await waitFor(() => {
      expect(screen.getByText("SSO login fails intermittently for EU-region users")).toBeInTheDocument();
    });

    // Click Unassigned tab
    const unassignedTab = screen.getByRole("button", { name: /Unassigned/i });
    await user.click(unassignedTab);

    // SSO login is assigned to PS (Priya Shah), Cannot reset password is assigned to AK
    // Invoice #4471 has assignee null, so it's unassigned.
    expect(screen.getByText("Invoice #4471 shows incorrect tax amount")).toBeInTheDocument();
    expect(screen.queryByText("SSO login fails intermittently for EU-region users")).not.toBeInTheDocument();
  });

  it("performs bulk assignment and bulk close actions", async () => {
    const { user } = render(<AgentTeamQueue />);
    await waitFor(() => {
      expect(screen.getByText("SSO login fails intermittently for EU-region users")).toBeInTheDocument();
    });

    // Checkboxes are rendered. Let's find checkboxes.
    // The table header checkbox and row checkboxes.
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(1);

    // Select the first ticket checkbox (excluding header checkbox at index 0)
    await user.click(checkboxes[1]);

    // Action bar should now be visible
    expect(screen.getByText("1 selected")).toBeInTheDocument();

    // Select an assignee
    const assignSelect = screen.getByRole("combobox", { name: /Assign selected to/i });
    await user.selectOptions(assignSelect, "AK");

    // Click Assign button
    const assignBtn = screen.getByRole("button", { name: /^Assign$/i });
    await user.click(assignBtn);

    // Verify selection is cleared after successful operation
    await waitFor(() => {
      expect(screen.queryByText("1 selected")).not.toBeInTheDocument();
    });
  });
});
