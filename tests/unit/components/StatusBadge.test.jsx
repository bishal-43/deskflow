import { describe, it, expect } from "vitest";
import { render, screen } from "../../test-utils";
import StatusBadge from "@/components/ui/StatusBadge";

describe("StatusBadge Component", () => {
  it("renders status label correctly", () => {
    render(<StatusBadge status="In Progress" />);
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });

  it("applies the correct CSS class case-insensitively", () => {
    const { rerender } = render(<StatusBadge status="Resolved" />);
    expect(screen.getByText("Resolved")).toHaveClass("status-badge--success");

    rerender(<StatusBadge status="high" />);
    expect(screen.getByText("high")).toHaveClass("status-badge--danger");

    rerender(<StatusBadge status="Pending" />);
    expect(screen.getByText("Pending")).toHaveClass("status-badge--warning");
  });

  it("falls back to secondary badge style for unknown values", () => {
    render(<StatusBadge status="UnknownStatus" />);
    expect(screen.getByText("UnknownStatus")).toHaveClass("status-badge--secondary");
  });
});
