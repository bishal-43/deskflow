import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import AdminConfig from "@/pages/admin/AdminConfig";

describe("CategoryMappingTab Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("deskflow-role", "ADMIN");
  });

  it("filters categories list by search query", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);

    const searchInput = screen.getByPlaceholderText(/search categories or description/i);
    await user.type(searchInput, "SSO problems");

    expect(screen.getAllByText("Login Issues").length).toBeGreaterThan(0);
    expect(screen.queryByText("Password Reset")).not.toBeInTheDocument();
  });

  it("filters categories list by Team, Priority and Status dropdowns", async () => {
    const { user, container } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);

    // Filter by Priority
    const prioritySelect = container.querySelector("#priority-filter");
    await user.selectOptions(prioritySelect, "High");
    expect(screen.getAllByText("Login Issues").length).toBeGreaterThan(0);
    expect(screen.queryByText("Password Reset")).not.toBeInTheDocument();

    // Reset priority
    await user.selectOptions(prioritySelect, "All Priorities");

    // Filter by Team
    const teamSelect = container.querySelector("#team-filter");
    await user.selectOptions(teamSelect, "IT Support");
    expect(screen.getAllByText("Login Issues").length).toBeGreaterThan(0);
    expect(screen.queryByText("Network Issues")).not.toBeInTheDocument();

    // Reset team
    await user.selectOptions(teamSelect, "All Teams");

    // Filter by Status
    const statusSelect = container.querySelector("#status-filter");
    await user.selectOptions(statusSelect, "Active");
    expect(screen.getAllByText("Login Issues").length).toBeGreaterThan(0);
  });

  it("renders empty state when search matches nothing and clears filters", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);

    const searchInput = screen.getByPlaceholderText(/search categories or description/i);
    await user.type(searchInput, "xyzxyznonexistentcategoryquery");

    expect(screen.getByText("No Categories Found")).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: /clear filters/i });
    await user.click(clearBtn);

    expect(screen.queryByText("No Categories Found")).not.toBeInTheDocument();
    expect(screen.getAllByText("Login Issues").length).toBeGreaterThan(0);
  });

  it("handles inline category row edits and updates context drafts", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);

    // Edit button on the first category row (Login Issues)
    // There is also mobile edit button, so we pick the first one which is desktop
    const editBtns = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editBtns[0]);

    // Test cancel edit first
    const cancelRowBtn = screen.getAllByRole("button", { name: /cancel/i })[0];
    await user.click(cancelRowBtn);

    // Start edit again (re-query to avoid stale DOM references)
    const freshEditBtns = screen.getAllByRole("button", { name: /edit/i });
    await user.click(freshEditBtns[0]);

    // We can select "Application Support" as Assigned Team on the desktop view select
    const teamSelects = screen.getAllByRole("combobox").filter(s => s.className === "inline-select");
    await user.selectOptions(teamSelects[0], "Application Support");

    // Toggle auto assign
    const autoAssignToggle = screen.getByLabelText("", { selector: "#auto-assign-1" });
    await user.click(autoAssignToggle);

    // Toggle status
    const statusToggle = screen.getByLabelText("", { selector: "#status-cat-1" });
    await user.click(statusToggle);

    // Click Save on row
    const saveRowBtn = screen.getByRole("button", { name: /^save$/i });
    await user.click(saveRowBtn);

    // Unsaved Changes badge should appear
    expect(screen.getByText("Unsaved Changes")).toBeInTheDocument();
  });

  it("handles column header sorting", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);

    const categoryHeader = screen.getByText(/category/i, { selector: ".sortable-header span" });
    await user.click(categoryHeader);
    // Toggles sorting direction
    await user.click(categoryHeader);
    expect(categoryHeader).toBeInTheDocument();

    const priorityHeader = screen.getByText(/default priority/i, { selector: ".sortable-header span" });
    await user.click(priorityHeader);
    await user.click(priorityHeader);
    expect(priorityHeader).toBeInTheDocument();

    const teamHeader = screen.getByText(/assigned team/i, { selector: ".sortable-header span" });
    await user.click(teamHeader);
    await user.click(teamHeader);
    expect(teamHeader).toBeInTheDocument();

    const statusHeader = screen.getByText(/status/i, { selector: ".sortable-header span" });
    await user.click(statusHeader);
    await user.click(statusHeader);
    expect(statusHeader).toBeInTheDocument();
  });
});
