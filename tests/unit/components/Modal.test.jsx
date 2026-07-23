import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "../../test-utils";
import Modal from "@/components/ui/Modal";

describe("Modal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <Modal isOpen={false} onClose={() => {}} title="Test Modal" />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders overlay, title, message, and footer buttons when open", () => {
    render(
      <Modal
        isOpen={true}
        onClose={() => {}}
        title="Confirm Delete"
        message="Are you sure you want to delete this category?"
        confirmLabel="Yes, Delete"
        cancelLabel="Discard"
      />
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Confirm Delete")).toBeInTheDocument();
    expect(screen.getByText("Are you sure you want to delete this category?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yes, Delete" })).toBeInTheDocument();
  });

  it("calls onClose when overlay or cancel button is clicked", async () => {
    const handleClose = vi.fn();
    const { user } = render(
      <Modal
        isOpen={true}
        onClose={handleClose}
        title="Title"
        cancelLabel="Cancel"
      />
    );
    
    // Click cancel button
    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Click overlay
    const overlay = screen.getByRole("dialog").parentElement;
    await user.click(overlay);
    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it("calls onConfirm when confirm button is clicked", async () => {
    const handleConfirm = vi.fn();
    const { user } = render(
      <Modal
        isOpen={true}
        onClose={() => {}}
        onConfirm={handleConfirm}
        title="Title"
        confirmLabel="Confirm"
      />
    );
    const confirmBtn = screen.getByRole("button", { name: "Confirm" });
    await user.click(confirmBtn);
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it("dismisses on Escape key down if isLoading is false", () => {
    const handleClose = vi.fn();
    render(
      <Modal
        isOpen={true}
        onClose={handleClose}
        title="Title"
      />
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("does not dismiss on Escape key down if isLoading is true", () => {
    const handleClose = vi.fn();
    render(
      <Modal
        isOpen={true}
        onClose={handleClose}
        title="Title"
        isLoading={true}
      />
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).not.toHaveBeenCalled();
  });

  it("disables buttons and shows loading state on confirm button", () => {
    render(
      <Modal
        isOpen={true}
        onClose={() => {}}
        title="Title"
        isLoading={true}
        confirmLabel="Confirm"
        cancelLabel="Cancel"
      />
    );
    expect(screen.getByRole("button", { name: "Processing..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });
});
