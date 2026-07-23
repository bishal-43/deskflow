import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import EmployeeDashboard from "@/pages/employee/Dashboard";

describe("EmployeeDashboard Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("deskflow-role", "EMPLOYEE");
  });

  it("loads and lists user's tickets", async () => {
    render(<EmployeeDashboard />);
    expect(screen.getByText("Loading your tickets...")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText("Loading your tickets...")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Laptop screen flickering")).toBeInTheDocument();
    expect(screen.getByText("Access request: Design folder")).toBeInTheDocument();
  });

  it("validates form fields and displays error helpers", async () => {
    const { user } = render(<EmployeeDashboard />);
    await waitFor(() => expect(screen.queryByText("Loading your tickets...")).not.toBeInTheDocument());

    const submitBtn = screen.getByRole("button", { name: /submit ticket/i });
    await user.click(submitBtn);

    // Subject is required in input component, but let's check validation message
    expect(screen.getByText("Subject is required.")).toBeInTheDocument();
    expect(screen.getByText("Please select a category.")).toBeInTheDocument();
  });

  it("updates priority automatically when selecting a category", async () => {
    const { user } = render(<EmployeeDashboard />);
    await waitFor(() => expect(screen.queryByText("Loading your tickets...")).not.toBeInTheDocument());

    const catSelect = screen.getByLabelText(/category/i);
    // Select "Login Issues" (mapped to defaultPriority "High" in mockData)
    await user.selectOptions(catSelect, "Login Issues");

    const prioritySelect = screen.getByLabelText(/priority/i);
    expect(prioritySelect.value).toBe("high");

    // Select empty category
    await user.selectOptions(catSelect, "");
    expect(prioritySelect.value).toBe("");
  });

  it("creates a ticket and appends it to the table", async () => {
    const { user } = render(<EmployeeDashboard />);
    await waitFor(() => expect(screen.queryByText("Loading your tickets...")).not.toBeInTheDocument());

    const subjectInput = screen.getByLabelText(/subject/i);
    const catSelect = screen.getByLabelText(/category/i);
    const submitBtn = screen.getByRole("button", { name: /submit ticket/i });

    await user.type(subjectInput, "New screen freeze issue");
    await user.selectOptions(catSelect, "Login Issues");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("New screen freeze issue")).toBeInTheDocument();
    });
  });
});
