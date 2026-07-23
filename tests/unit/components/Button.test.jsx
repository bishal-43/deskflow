import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../../test-utils";
import Button from "@/components/ui/Button";

describe("Button Component", () => {
  it("renders correctly with default props", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: /click me/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass("btn", "btn--primary", "btn--md");
  });

  it("applies different sizes and variants", () => {
    const { rerender } = render(<Button variant="danger" size="lg">Danger</Button>);
    let button = screen.getByRole("button", { name: /danger/i });
    expect(button).toHaveClass("btn--danger", "btn--lg");

    rerender(<Button variant="outline" size="sm">Outline</Button>);
    button = screen.getByRole("button", { name: /outline/i });
    expect(button).toHaveClass("btn--outline", "btn--sm");
  });

  it("stretches to full width when fullWidth is true", () => {
    render(<Button fullWidth>Wide Button</Button>);
    const button = screen.getByRole("button", { name: /wide button/i });
    expect(button).toHaveClass("btn--full-width");
  });

  it("handles clicks correctly", async () => {
    const handleClick = vi.fn();
    const { user } = render(<Button onClick={handleClick}>Click</Button>);
    const button = screen.getByRole("button", { name: /click/i });
    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not trigger onClick when disabled", async () => {
    const handleClick = vi.fn();
    const { user } = render(<Button onClick={handleClick} disabled>Disabled</Button>);
    const button = screen.getByRole("button", { name: /disabled/i });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
