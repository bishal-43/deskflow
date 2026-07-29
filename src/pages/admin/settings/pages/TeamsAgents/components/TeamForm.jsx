import PropTypes from "prop-types";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

export default function TeamForm({
  isOpen,
  onClose,
  title,
  formData,
  formErrors,
  isLoading,
  onChange,
  onSubmit,
  submitLabel,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={onSubmit} className="teams-agents__form">
        <Input
          id={`${title.toLowerCase().replace(/\s/g, "-")}-name`}
          label="Team Name"
          placeholder="e.g. Database Administrators"
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          error={formErrors.name}
          required
          disabled={isLoading}
        />

        <Input
          id={`${title.toLowerCase().replace(/\s/g, "-")}-desc`}
          label="Description"
          placeholder="Provide a summary of team responsibilities"
          value={formData.description}
          onChange={(e) => onChange({ ...formData, description: e.target.value })}
          error={formErrors.description}
          disabled={isLoading}
        />

        <Select
          id={`${title.toLowerCase().replace(/\s/g, "-")}-status`}
          label="Status"
          value={formData.status}
          onChange={(e) => onChange({ ...formData, status: e.target.value })}
          options={STATUS_OPTIONS}
          required
          disabled={isLoading}
        />

        <div className="modal-form-actions">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? `${submitLabel}...` : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

TeamForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  formData: PropTypes.object.isRequired,
  formErrors: PropTypes.object.isRequired,
  isLoading: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  submitLabel: PropTypes.string.isRequired,
};
