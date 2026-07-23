import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../../test-utils";
import ToastProvider from "@/components/ui/Toast/Toast.jsx";
import { showToast } from "@/components/ui/Toast/toast.js";
import toast from "react-hot-toast";

vi.mock("react-hot-toast", () => {
  const mockToast = vi.fn();
  mockToast.success = vi.fn();
  mockToast.error = vi.fn();
  return {
    default: mockToast,
    toast: mockToast,
    Toaster: () => <div data-testid="toaster-container" />,
  };
});

describe("Toast Component and Utility", () => {
  it("renders ToastProvider correctly", () => {
    render(<ToastProvider />);
    expect(screen.getByTestId("toaster-container")).toBeInTheDocument();
  });

  it("calls underlying react-hot-toast methods in showToast", () => {
    const successSpy = vi.spyOn(toast, "success");
    const errorSpy = vi.spyOn(toast, "error");

    showToast.success("Success msg");
    expect(successSpy).toHaveBeenCalledWith("Success msg");

    showToast.error("Error msg");
    expect(errorSpy).toHaveBeenCalledWith("Error msg");

    showToast.info("Info msg");
    expect(toast).toHaveBeenCalledWith("Info msg");
  });
});
