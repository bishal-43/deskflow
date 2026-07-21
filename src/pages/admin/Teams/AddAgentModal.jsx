import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LuX } from "react-icons/lu";
import PropTypes from "prop-types";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

import "./Teams.css";

const agentSchema = z.object({
  name: z.string().trim()
    .min(2, { message: "Agent name must be at least 2 characters." })
    .max(50, { message: "Agent name must be less than 50 characters." }),
  team: z.string().min(1, { message: "Please select a team." }),
  status: z.enum(["Active", "Away"], { required_error: "Status is required." }),
});

export default function AddAgentModal({ isOpen, onClose, onAdd, isSubmitting }) {
  const modalRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      name: "",
      team: "",
      status: "Active",
    },
  });

  // Handle Escape key to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Focus trapping logic
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const focusableElementsString = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const modalElement = modalRef.current;
    
    // Set focus on first element on open
    const focusableElements = Array.from(modalElement.querySelectorAll(focusableElementsString));
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    const handleFocusTrap = (e) => {
      if (e.key !== "Tab") return;

      const elements = Array.from(modalElement.querySelectorAll(focusableElementsString));
      if (elements.length === 0) return;
      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab: if focus is on first, jump to last
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        // Tab: if focus is on last, jump to first
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    modalElement.addEventListener("keydown", handleFocusTrap);
    return () => modalElement.removeEventListener("keydown", handleFocusTrap);
  }, [isOpen]);

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await onAdd(data);
      reset();
      onClose();
    } catch {
      // Mutation handles error toasts
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-desc"
      >
        <div className="modal-header">
          <div className="modal-title-area">
            <h3 id="modal-title" className="modal-title">
              Add New Agent
            </h3>
            <div id="modal-desc" className="modal-meta-row">
              <span>Register a support operator to the desk</span>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <LuX aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="modal-form-grid">
              <Input
                id="agent-name"
                label="Agent Name"
                placeholder="e.g. Ananya Rao"
                error={errors.name?.message}
                required
                disabled={isSubmitting}
                aria-required="true"
                {...register("name")}
              />

              <Select
                id="agent-team"
                label="Team Assignment"
                placeholder="Select team"
                options={[
                  { value: "Platform Support", label: "Platform Support" },
                  { value: "Finance Support", label: "Finance Support" },
                  { value: "Identity Team", label: "Identity Team" },
                  { value: "Product Ops", label: "Product Ops" },
                  { value: "General Support", label: "General Support" },
                ]}
                error={errors.team?.message}
                required
                disabled={isSubmitting}
                aria-required="true"
                {...register("team")}
              />

              <Select
                id="agent-status"
                label="Initial Status"
                options={[
                  { value: "Active", label: "Active" },
                  { value: "Away", label: "Away" },
                ]}
                error={errors.status?.message}
                required
                disabled={isSubmitting}
                aria-required="true"
                {...register("status")}
              />
            </div>
          </div>

          <div className="modal-footer teams-modal-footer">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="secondary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Agent"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

AddAgentModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool.isRequired,
};
