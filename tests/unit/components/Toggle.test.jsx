import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../../test-utils";
import Toggle from "@/components/ui/Toggle";

describe("Toggle Component", () => {
  it("renders with correct checked state and label", () => {
    render(
      <Toggle
        id="test-toggle"
        label="Enable Notifications"
        checked={true}
        onChange={() => {}}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
    expect(screen.getByText("Enable Notifications")).toBeInTheDocument();
  });

  it("renders with correct unchecked state", () => {
    render(
      <Toggle
        id="test-toggle"
        checked={false}
        onChange={() => {}}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("calls onChange callback when clicked", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      <Toggle
        id="test-toggle"
        checked={false}
        onChange={handleChange}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("renders in disabled state", () => {
    render(
      <Toggle
        id="test-toggle"
        checked={false}
        disabled={true}
        onChange={() => {}}
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeDisabled();
    expect(checkbox.closest(".toggle-container")).toHaveClass("toggle-container--disabled");
  });
});
