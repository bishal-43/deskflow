import PropTypes from "prop-types";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function CategoryMappingModal({
  isOpen,
  onClose,
  teamName,
  categories,
  selectedCategory,
  isSaving,
  onCategoryChange,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={teamName ? `Map Category to ${teamName}` : "Map Category"}
    >
      <form onSubmit={onSubmit} className="sla-routing__form">
        <div>
          <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
            Select Ticket Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="sla-routing__select-input"
            required
          >
            <option value="">-- Choose Category --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="modal-form-actions">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || !selectedCategory}
          >
            {isSaving ? "Saving..." : "Save Mapping"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

CategoryMappingModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  teamName: PropTypes.string,
  categories: PropTypes.array.isRequired,
  selectedCategory: PropTypes.string.isRequired,
  isSaving: PropTypes.bool.isRequired,
  onCategoryChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
