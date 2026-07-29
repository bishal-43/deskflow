import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import { LuCircleAlert } from "react-icons/lu";
import SlaRow from "./SlaRow";

export default function SlaTable({
  slaRules,
  slaError,
  isSlaLoading,
  isSlaSaving,
  editingRowId,
  editResponseHours,
  editResolutionHours,
  onStartEditing,
  onCancelEditing,
  onSave,
  onResponseHoursChange,
  onResolutionHoursChange,
}) {
  return (
    <Card title="SLA Priority Configuration">
      <p className="sla-routing__desc">
        Setup response and resolution targets in hours per priority tier.
      </p>

      {slaError ? (
        <div className="sla-routing__callout-error sla-routing__margin-bottom-md">
          <LuCircleAlert />
          <span>{slaError}</span>
        </div>
      ) : isSlaLoading ? (
        <div className="sla-routing__text-center sla-routing__padding-lg">Loading SLA rules...</div>
      ) : slaRules.length === 0 ? (
        <div className="sla-routing__text-center sla-routing__padding-lg" style={{ color: "var(--color-text-secondary)" }}>
          No SLA rules found.
        </div>
      ) : (
        <div className="sla-routing__table-wrapper">
          <table className="sla-routing__table">
            <thead>
              <tr>
                <th>Priority</th>
                <th>Response (Hrs)</th>
                <th>Resolution (Hrs)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slaRules.map((rule) => (
                <SlaRow
                  key={rule.id}
                  rule={rule}
                  isEditing={editingRowId === rule.id}
                  isSaving={isSlaSaving}
                  editResponseHours={editResponseHours}
                  editResolutionHours={editResolutionHours}
                  onStartEditing={onStartEditing}
                  onCancelEditing={onCancelEditing}
                  onSave={onSave}
                  onResponseHoursChange={onResponseHoursChange}
                  onResolutionHoursChange={onResolutionHoursChange}
                  isAnyRowEditing={editingRowId !== null}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

SlaTable.propTypes = {
  slaRules: PropTypes.array.isRequired,
  slaError: PropTypes.string,
  isSlaLoading: PropTypes.bool.isRequired,
  isSlaSaving: PropTypes.bool.isRequired,
  editingRowId: PropTypes.string,
  editResponseHours: PropTypes.string.isRequired,
  editResolutionHours: PropTypes.string.isRequired,
  onStartEditing: PropTypes.func.isRequired,
  onCancelEditing: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onResponseHoursChange: PropTypes.func.isRequired,
  onResolutionHoursChange: PropTypes.func.isRequired,
};
