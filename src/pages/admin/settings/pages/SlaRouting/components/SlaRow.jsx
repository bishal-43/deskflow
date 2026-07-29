import PropTypes from "prop-types";
import Button from "@/components/ui/Button";

export default function SlaRow({
  rule,
  isEditing,
  isSaving,
  editResponseHours,
  editResolutionHours,
  onStartEditing,
  onCancelEditing,
  onSave,
  onResponseHoursChange,
  onResolutionHoursChange,
  isAnyRowEditing,
}) {
  return (
    <tr>
      <td className="sla-routing__bold">{rule.priority}</td>
      <td>
        {isEditing ? (
          <input
            type="number"
            min="1"
            step="1"
            value={editResponseHours}
            onChange={(e) => onResponseHoursChange(e.target.value)}
            className="sla-routing__select-input sla-routing__input-number"
            disabled={isSaving}
          />
        ) : (
          `${rule.responseTimeHours} hrs`
        )}
      </td>
      <td>
        {isEditing ? (
          <input
            type="number"
            min="1"
            step="1"
            value={editResolutionHours}
            onChange={(e) => onResolutionHoursChange(e.target.value)}
            className="sla-routing__select-input sla-routing__input-number"
            disabled={isSaving}
          />
        ) : (
          `${rule.resolutionTimeHours} hrs`
        )}
      </td>
      <td>
        {isEditing ? (
          <div className="sla-routing__actions">
            <Button
              size="sm"
              variant="primary"
              onClick={() => onSave(rule.id)}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onCancelEditing}
              disabled={isSaving}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onStartEditing(rule)}
            disabled={isAnyRowEditing}
          >
            Edit
          </Button>
        )}
      </td>
    </tr>
  );
}

SlaRow.propTypes = {
  rule: PropTypes.object.isRequired,
  isEditing: PropTypes.bool.isRequired,
  isSaving: PropTypes.bool.isRequired,
  editResponseHours: PropTypes.string.isRequired,
  editResolutionHours: PropTypes.string.isRequired,
  onStartEditing: PropTypes.func.isRequired,
  onCancelEditing: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onResponseHoursChange: PropTypes.func.isRequired,
  onResolutionHoursChange: PropTypes.func.isRequired,
  isAnyRowEditing: PropTypes.bool.isRequired,
};
