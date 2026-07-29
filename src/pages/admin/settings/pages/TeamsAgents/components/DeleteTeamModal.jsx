import PropTypes from "prop-types";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function DeleteTeamModal({
  isOpen,
  onClose,
  teamName,
  isLoading,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isLoading && onClose()}
      title="Delete Support Team"
    >
      <div className="teams-agents__delete-modal-body">
        <p>
          Are you sure you want to delete the support team{" "}
          <strong>{teamName}</strong>?
        </p>
        <p className="teams-agents__delete-warning">
          This operation will disconnect any mapped agents and cannot be undone.
        </p>

        <div className="modal-form-actions">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" disabled={isLoading} onClick={onConfirm}>
            {isLoading ? "Deleting..." : "Delete Team"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

DeleteTeamModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  teamName: PropTypes.string,
  isLoading: PropTypes.bool.isRequired,
  onConfirm: PropTypes.func.isRequired,
};
