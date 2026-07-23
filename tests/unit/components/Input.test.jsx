import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../../test-utils";
import Input from "@/components/ui/Input";

describe("Input Component", () => {
  it("renders with a label and placeholder correctly", () => {
    render(
      <Input
        id="test-input"
        label="Username"
        placeholder="Enter username"
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter username/i)).toBeInTheDocument();
  });

  it("shows asterisk when required is true", () => {
    render(
      <Input
        id="test-input"
        label="Username"
        required
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renders error message and applies error class", () => {
    render(
      <Input
        id="test-input"
        label="Username"
        error="Invalid username"
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByText("Invalid username")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveClass("input--error");
  });

  it("triggers onChange handler when text is input", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      <Input
        id="test-input"
        label="Username"
        value=""
        onChange={handleChange}
      />
    );
    const input = screen.getByRole("textbox");
    await user.type(input, "hello");
    expect(handleChange).toHaveBeenCalled();
  });

  it("is disabled when disabled prop is true", () => {
    render(
      <Input
        id="test-input"
        label="Username"
        disabled
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByRole("textbox")).toBeDisabled();
  });
});
