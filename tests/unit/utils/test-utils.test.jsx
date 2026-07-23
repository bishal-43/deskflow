import { describe, it, expect } from "vitest";
import { render, screen } from "../../test-utils";
import { useConfig } from "@/context/ConfigContext";

function DummyComponent() {
  const { role } = useConfig();
  return <div data-testid="role-display">{role}</div>;
}

describe("test-utils", () => {
  it("renders components wrapped with provider state successfully", () => {
    localStorage.setItem("deskflow-role", "AGENT");
    render(<DummyComponent />);
    const display = screen.getByTestId("role-display");
    expect(display).toBeInTheDocument();
    expect(display.textContent).toBe("AGENT");
  });

  it("throws error when useConfig is used outside ConfigProvider", () => {
    const TestComponent = () => {
      useConfig();
      return null;
    };
    // Suppress console.error output for expected error throw
    const consoleError = console.error;
    console.error = () => {};
    expect(() => render(<TestComponent />, { wrapper: undefined })).toThrow(
      "useConfig must be used within a ConfigProvider"
    );
    console.error = consoleError;
  });
});
