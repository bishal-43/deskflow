import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../../test-utils";
import Select from "@/components/ui/Select";

describe("Select Component", () => {
  const options = [
    { value: "opt1", label: "Option 1" },
    { value: "opt2", label: "Option 2" },
  ];

  it("renders label and options correctly", () => {
    render(
      <Select
        id="test-select"
        label="Dropdown"
        options={options}
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByLabelText(/dropdown/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Select an option" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Option 1" })).toBeInTheDocument();
  });

  it("shows asterisk when required is true", () => {
    render(
      <Select
        id="test-select"
        label="Dropdown"
        options={options}
        required
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("displays error helper text and applies error class", () => {
    render(
      <Select
        id="test-select"
        label="Dropdown"
        options={options}
        error="Selection is required"
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByText("Selection is required")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveClass("select--error");
  });

  it("calls onChange callback when selecting a new option", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      <Select
        id="test-select"
        label="Dropdown"
        options={options}
        value=""
        onChange={handleChange}
      />
    );
    const select = screen.getByRole("combobox");
    await user.selectOptions(select, "opt1");
    expect(handleChange).toHaveBeenCalled();
  });

  it("disables select when disabled prop is true", () => {
    render(
      <Select
        id="test-select"
        label="Dropdown"
        options={options}
        disabled
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
  });
});
