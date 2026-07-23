import { describe, it, expect } from "vitest";
import { render, screen } from "../../test-utils";
import App from "@/App";

describe("App Component", () => {
  it("renders the root application route successfully", () => {
    render(<App />);
    expect(screen.getByText("DeskFlow")).toBeInTheDocument();
  });
});
