import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "../../test-utils";
import Header from "@/components/layout/Header";

describe("Header Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders app title and welcome message with capitalized role label", () => {
    localStorage.setItem("deskflow-role", "ADMIN");
    render(<Header />);
    expect(screen.getByRole("heading", { name: "DeskFlow" })).toBeInTheDocument();
    expect(screen.getByText("Welcome, Admin")).toBeInTheDocument();
  });

  it("capitalizes the role label for agent", () => {
    localStorage.setItem("deskflow-role", "AGENT");
    render(<Header />);
    expect(screen.getByText("Welcome, Agent")).toBeInTheDocument();
  });

  it("allows switching theme style", async () => {
    localStorage.setItem("deskflow-role", "EMPLOYEE");
    const { user } = render(<Header />);
    const themeBtn = screen.getByRole("button", {
      name: /switch to dark mode/i,
    });
    expect(themeBtn).toBeInTheDocument();
    await user.click(themeBtn);
    expect(
      screen.getByRole("button", { name: /switch to light mode/i })
    ).toBeInTheDocument();
  });
});
