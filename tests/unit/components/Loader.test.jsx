import { describe, it, expect } from "vitest";
import { render, screen } from "../../test-utils";
import Loader from "@/components/ui/Loader";

describe("Loader Component", () => {
  it("renders spinner with default size", () => {
    render(<Loader />);
    const loader = screen.getByRole("status");
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveClass("loader", "loader--md");
  });

  it("applies sizes and fullPage configurations", () => {
    const { rerender } = render(<Loader size="lg" fullPage />);
    let loader = screen.getByRole("status");
    expect(loader).toHaveClass("loader--lg", "loader--full-page");

    rerender(<Loader size="sm" />);
    loader = screen.getByRole("status");
    expect(loader).toHaveClass("loader--sm");
    expect(loader).not.toHaveClass("loader--full-page");
  });

  it("renders with helper labels", () => {
    render(<Loader label="Checking configs..." />);
    expect(screen.getByText("Checking configs...")).toBeInTheDocument();
  });
});
