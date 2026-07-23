import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "../../test-utils";
import Login from "@/pages/auth/Login/Login";
import { ToastProvider } from "@/components/ui/Toast";

describe("Login Component (Login Flow)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders email and password inputs and sign-in button", () => {
    render(<Login />);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In/i })).toBeInTheDocument();
  });

  it("shows error toast when login fails with invalid credentials", async () => {
    // Render ToastProvider so we can assert on toast notifications
    const { user } = render(
      <>
        <ToastProvider />
        <Login />
      </>
    );

    const emailInput = screen.getByPlaceholderText("name@company.com");
    const passwordInput = screen.getByPlaceholderText("••••••••");
    const submitBtn = screen.getByRole("button", { name: /Sign In/i });

    await user.type(emailInput, "wrong@test.com");
    await user.type(passwordInput, "wrongpassword");
    await user.click(submitBtn);

    // Assert that the error notification appears
    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
  });

  it("successfully signs in and stores token and role in localStorage", async () => {
    const { user } = render(
      <>
        <ToastProvider />
        <Login />
      </>
    );

    const emailInput = screen.getByPlaceholderText("name@company.com");
    const passwordInput = screen.getByPlaceholderText("••••••••");
    const submitBtn = screen.getByRole("button", { name: /Sign In/i });

    await user.type(emailInput, "employee@test.com");
    await user.type(passwordInput, "123456");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Logged in successfully!")).toBeInTheDocument();
    });

    const storedAuth = JSON.parse(localStorage.getItem("deskflow-auth"));
    expect(storedAuth.role).toBe("EMPLOYEE");
    expect(storedAuth.token).toBe("mock-access-token");
  });
});
