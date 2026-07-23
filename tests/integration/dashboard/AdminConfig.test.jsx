import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "../../test-utils";
import AdminConfig from "@/pages/admin/AdminConfig";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";

describe("AdminConfig Integration (Configuration Page)", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("deskflow-role", "ADMIN");
  });

  it("renders configuration skeleton, loads details, and allows switching tabs", async () => {
    const { user } = render(<AdminConfig />);
    expect(screen.getByText("Admin Configuration")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument();
    });

    // Default tab is SLA Policies
    expect(screen.getByRole("heading", { name: "SLA Policies" })).toBeInTheDocument();

    // Switch to Category Mapping tab
    const tabBtn = screen.getByRole("tab", { name: /category mapping/i });
    await user.click(tabBtn);
    expect(screen.getByRole("heading", { name: "Category Mapping" })).toBeInTheDocument();

    // Switch to Preview Routing tab
    const previewTab = screen.getByRole("tab", { name: /preview routing/i });
    await user.click(previewTab);
    expect(screen.getByRole("heading", { name: "Preview Routing Flow" })).toBeInTheDocument();
  });

  it("handles inline SLA edits and validates rule constraints", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());

    // Click "Edit" on the first row (Critical priority)
    const editBtns = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editBtns[0]);

    // Check that we have inputs for firstResponseTime, resolutionTime, escalationTime (renders on both desktop and mobile views)
    const inputs = screen.getAllByRole("spinbutton");
    expect(inputs.length).toBe(6); // 3 desktop + 3 mobile

    // Click exact "Save" button in the row editor
    const saveBtn = screen.getByRole("button", { name: /^save$/i });

    // Test firstResponse <= 0
    await user.clear(inputs[0]);
    await user.type(inputs[0], "-1");
    await user.click(saveBtn);
    expect(screen.getAllByText("Must be a number greater than 0.").length).toBe(2);

    // Test resolution <= 0
    await user.clear(inputs[0]);
    await user.type(inputs[0], "1");
    await user.clear(inputs[1]);
    await user.type(inputs[1], "-1");
    await user.click(saveBtn);
    expect(screen.getAllByText("Must be a number greater than 0.").length).toBe(2);

    // Test escalation < 0
    await user.clear(inputs[1]);
    await user.type(inputs[1], "4");
    await user.clear(inputs[2]);
    await user.type(inputs[2], "-1");
    await user.click(saveBtn);
    expect(screen.getAllByText("Must be a non-negative number.").length).toBe(2);

    // Input invalid resolution time (less than first response)
    await user.clear(inputs[0]);
    await user.type(inputs[0], "4"); // First response = 4 hr
    await user.clear(inputs[1]);
    await user.type(inputs[1], "2"); // Resolution = 2 hr (invalid!)
    await user.clear(inputs[2]);
    await user.type(inputs[2], "1");
    await user.click(saveBtn);

    expect(screen.getAllByText("Resolution must be greater than or equal to First Response.").length).toBe(2);

    // Input invalid escalation time (greater than resolution)
    await user.clear(inputs[0]);
    await user.type(inputs[0], "1");
    await user.clear(inputs[1]);
    await user.type(inputs[1], "4");
    await user.clear(inputs[2]);
    await user.type(inputs[2], "6"); // Escalation = 6 hr > 4 hr resolution (invalid!)
    await user.click(saveBtn);

    expect(screen.getAllByText("Escalation must be less than or equal to Resolution.").length).toBe(2);

    // Cancel edit
    const cancelBtn = screen.getAllByRole("button", { name: /cancel/i })[0];
    await user.click(cancelBtn);
    expect(screen.queryAllByText("Resolution must be greater than or equal to First Response.").length).toBe(0);
    expect(screen.queryAllByText("Escalation must be less than or equal to Resolution.").length).toBe(0);
  });

  it("manages dirty state, opens saving confirmation dialog, and saves", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());

    expect(screen.queryByText("Unsaved Changes")).not.toBeInTheDocument();

    // Click Edit SLA row
    const editBtns = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editBtns[0]);

    // Change Critical SLA first response to 1.5 hr
    const inputs = screen.getAllByRole("spinbutton");
    await user.clear(inputs[0]);
    await user.type(inputs[0], "1.5");

    // Toggle auto escalation
    const autoEscToggle = screen.getByLabelText("", { selector: "#auto-esc-Critical" });
    await user.click(autoEscToggle);

    // Toggle status
    const statusSlaToggle = screen.getByLabelText("", { selector: "#status-sla-Critical" });
    await user.click(statusSlaToggle);

    const saveRowBtn = screen.getByRole("button", { name: /^save$/i });
    await user.click(saveRowBtn);

    // Verify unsaved changes badge appears
    expect(screen.getByText("Unsaved Changes")).toBeInTheDocument();

    // Click save changes in sticky header
    const saveChangesBtn = screen.getByRole("button", { name: /save changes/i });
    await user.click(saveChangesBtn);

    // Verify modal is open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Save Configuration?")).toBeInTheDocument();

    // Cancel save modal first to cover onClose handler
    const cancelModalBtn = screen.getAllByRole("button", { name: "Cancel" })[0];
    await user.click(cancelModalBtn);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Open save modal again and confirm
    await user.click(saveChangesBtn);
    const confirmBtn = screen.getByRole("button", { name: /^save$/i });
    await user.click(confirmBtn);

    // Modal is closed, badge is gone
    await waitFor(() => {
      expect(screen.queryByText("Unsaved Changes")).not.toBeInTheDocument();
    });
  });

  it("manages dirty state, opens reset confirmation dialog, and discards", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());

    // Edit SLA
    const editBtns = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editBtns[0]);
    const inputs = screen.getAllByRole("spinbutton");
    await user.clear(inputs[0]);
    await user.type(inputs[0], "1.5");
    
    const saveRowBtn = screen.getByRole("button", { name: /^save$/i });
    await user.click(saveRowBtn);

    // Verify unsaved changes badge
    expect(screen.getByText("Unsaved Changes")).toBeInTheDocument();

    // Click Reset
    const resetChangesBtn = screen.getByRole("button", { name: /^reset$/i });
    await user.click(resetChangesBtn);

    // Confirm discard in modal
    expect(screen.getByText("Discard Unsaved Changes?")).toBeInTheDocument();

    // Cancel modal first to cover reset onClose handler
    const cancelResetBtn = screen.getAllByRole("button", { name: "Cancel" })[0];
    await user.click(cancelResetBtn);
    expect(screen.queryByText("Discard Unsaved Changes?")).not.toBeInTheDocument();

    // Click reset again and discard
    await user.click(resetChangesBtn);
    const discardBtn = screen.getByRole("button", { name: "Discard" });
    await user.click(discardBtn);

    // Badge is gone
    await waitFor(() => {
      expect(screen.queryByText("Unsaved Changes")).not.toBeInTheDocument();
    });
  });

  it("renders connection error card and handles connection retry", async () => {
    // Force config fetch to fail
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 503 });
      })
    );

    const { user } = render(<AdminConfig />);

    // Wait for error card to render
    await waitFor(() => {
      expect(screen.getByText("Unable to load configuration")).toBeInTheDocument();
    });

    expect(screen.getByText("Unable to load configuration. Please try again.")).toBeInTheDocument();

    // Restore API to return valid config
    server.resetHandlers();

    // Click retry connection
    const retryBtn = screen.getByRole("button", { name: /retry connection/i });
    await user.click(retryBtn);

    // It should load successfully and render tab pane headers
    await waitFor(() => {
      expect(screen.queryByText("Unable to load configuration")).not.toBeInTheDocument();
    });
    expect(screen.getByRole("heading", { name: "SLA Policies" })).toBeInTheDocument();
  });

  it("filters preview categories in Preview Routing Flow tab and shows empty state when none match", async () => {
    const { user } = render(<AdminConfig />);
    await waitFor(() => expect(screen.queryByText("Loading configuration...")).not.toBeInTheDocument());

    const previewTab = screen.getByRole("tab", { name: /preview routing/i });
    await user.click(previewTab);

    // Filter preview categories search
    const searchInput = screen.getByPlaceholderText(/filter preview categories/i);
    await user.type(searchInput, "Login");

    expect(screen.getByText("Login Issues")).toBeInTheDocument();
    expect(screen.queryByText("Password Reset")).not.toBeInTheDocument();

    // Type a query matching nothing
    await user.clear(searchInput);
    await user.type(searchInput, "nonexistentpreviewsearchquery");

    expect(screen.getByText("No Active Mappings to Preview")).toBeInTheDocument();
  });
});
