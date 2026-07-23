import { useState } from "react";
import PropTypes from "prop-types";
import { useConfig } from "@/context/ConfigContext";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Toggle from "@/components/ui/Toggle";

export default function SlaRulesTab() {
  const { draftConfig, updateDraftSla } = useConfig();
  const [editingPriority, setEditingPriority] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [errors, setErrors] = useState({});

  const handleStartEdit = (row) => {
    setEditingPriority(row.priority);
    setEditValues({ ...row });
    setErrors({});
  };

  const handleCancelEdit = () => {
    setEditingPriority(null);
    setEditValues({});
    setErrors({});
  };

  const handleInputChange = (field, val) => {
    setEditValues((prev) => ({ ...prev, [field]: val }));
    // Clear errors for that field as the user types
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateRow = () => {
    const errs = {};
    const firstResponse = Number(editValues.firstResponseTime);
    const resolution = Number(editValues.resolutionTime);
    const escalation = Number(editValues.escalationTime);

    if (isNaN(firstResponse) || firstResponse <= 0) {
      errs.firstResponseTime = "Must be a number greater than 0.";
    }
    if (isNaN(resolution) || resolution <= 0) {
      errs.resolutionTime = "Must be a number greater than 0.";
    } else if (resolution < firstResponse) {
      errs.resolutionTime = "Resolution must be greater than or equal to First Response.";
    }
    if (isNaN(escalation) || escalation < 0) {
      errs.escalationTime = "Must be a non-negative number.";
    } else if (escalation > resolution) {
      errs.escalationTime = "Escalation must be less than or equal to Resolution.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveRow = () => {
    if (!validateRow()) return;

    // Convert values to numeric types
    const updated = {
      ...editValues,
      firstResponseTime: Number(editValues.firstResponseTime),
      resolutionTime: Number(editValues.resolutionTime),
      escalationTime: Number(editValues.escalationTime),
    };

    updateDraftSla(editValues.priority, updated);
    setEditingPriority(null);
    setEditValues({});
    setErrors({});
  };

  return (
    <div className="tab-pane">
      <div className="tab-pane__header">
        <div>
          <h2 className="tab-pane__title">SLA Policies</h2>
          <p className="tab-pane__subtitle">
            Configure response, resolution, and escalation thresholds for each ticket priority level.
          </p>
        </div>
      </div>

      <div className="table-wrapper select-none">
        <table className="table">
          <thead>
            <tr>
              <th>Priority</th>
              <th>Badge Color</th>
              <th>First Response (hours)</th>
              <th>Resolution (hours)</th>
              <th>Escalation After (hours)</th>
              <th>Auto Escalation</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {draftConfig.slas.map((row) => {
              const isEditing = editingPriority === row.priority;

              return (
                <tr key={row.priority} className={isEditing ? "table__row--editing" : ""}>
                  <td>
                    <span className="font-semibold">{row.priority}</span>
                  </td>
                  <td>
                    <StatusBadge status={row.priority} />
                  </td>
                  <td>
                    {isEditing ? (
                      <div className="inline-input-container">
                        <input
                          type="number"
                          className={`inline-input ${errors.firstResponseTime ? "inline-input--error" : ""}`}
                          value={editValues.firstResponseTime}
                          onChange={(e) => handleInputChange("firstResponseTime", e.target.value)}
                          min="0.1"
                          step="0.1"
                          required
                        />
                        {errors.firstResponseTime && (
                          <span className="inline-input-error-msg">{errors.firstResponseTime}</span>
                        )}
                      </div>
                    ) : (
                      <span>{row.firstResponseTime} hr</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <div className="inline-input-container">
                        <input
                          type="number"
                          className={`inline-input ${errors.resolutionTime ? "inline-input--error" : ""}`}
                          value={editValues.resolutionTime}
                          onChange={(e) => handleInputChange("resolutionTime", e.target.value)}
                          min="0.1"
                          step="0.1"
                          required
                        />
                        {errors.resolutionTime && (
                          <span className="inline-input-error-msg">{errors.resolutionTime}</span>
                        )}
                      </div>
                    ) : (
                      <span>{row.resolutionTime} hr</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <div className="inline-input-container">
                        <input
                          type="number"
                          className={`inline-input ${errors.escalationTime ? "inline-input--error" : ""}`}
                          value={editValues.escalationTime}
                          onChange={(e) => handleInputChange("escalationTime", e.target.value)}
                          min="0"
                          step="0.1"
                          required
                        />
                        {errors.escalationTime && (
                          <span className="inline-input-error-msg">{errors.escalationTime}</span>
                        )}
                      </div>
                    ) : (
                      <span>{row.escalationTime} hr</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <Toggle
                        id={`auto-esc-${row.priority}`}
                        checked={editValues.autoEscalation}
                        onChange={(e) => handleInputChange("autoEscalation", e.target.checked)}
                      />
                    ) : (
                      <span className={`status-pill ${row.autoEscalation ? "status-pill--success" : "status-pill--secondary"}`}>
                        {row.autoEscalation ? "Enabled" : "Disabled"}
                      </span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <Toggle
                        id={`status-sla-${row.priority}`}
                        checked={editValues.status === "Active"}
                        onChange={(e) => handleInputChange("status", e.target.checked ? "Active" : "Inactive")}
                      />
                    ) : (
                      <StatusBadge status={row.status} />
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <div className="table-actions">
                        <Button variant="success" size="sm" onClick={handleSaveRow}>
                          Save
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartEdit(row)}
                        disabled={editingPriority !== null}
                      >
                        Edit
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      {/* v8 ignore start */}
      <div className="mobile-cards">
        {draftConfig.slas.map((row) => {
          const isEditing = editingPriority === row.priority;

          return (
            <div
              key={row.priority}
              className={`mobile-card ${isEditing ? "mobile-card--editing" : ""}`}
            >
              <div className="mobile-card__header">
                <span className="mobile-card__title">{row.priority} Priority</span>
                <StatusBadge status={row.priority} />
              </div>

              <div className="mobile-card__body">
                <div className="mobile-card__row">
                  <span className="mobile-card__label">First Response Time</span>
                  {isEditing ? (
                    <div className="mobile-input-group">
                      <input
                        type="number"
                        className={`inline-input ${errors.firstResponseTime ? "inline-input--error" : ""}`}
                        value={editValues.firstResponseTime}
                        onChange={(e) => handleInputChange("firstResponseTime", e.target.value)}
                      />
                      {errors.firstResponseTime && <span className="error-text">{errors.firstResponseTime}</span>}
                    </div>
                  ) : (
                    <span className="mobile-card__value">{row.firstResponseTime} hours</span>
                  )}
                </div>

                <div className="mobile-card__row">
                  <span className="mobile-card__label">Resolution Time</span>
                  {isEditing ? (
                    <div className="mobile-input-group">
                      <input
                        type="number"
                        className={`inline-input ${errors.resolutionTime ? "inline-input--error" : ""}`}
                        value={editValues.resolutionTime}
                        onChange={(e) => handleInputChange("resolutionTime", e.target.value)}
                      />
                      {errors.resolutionTime && <span className="error-text">{errors.resolutionTime}</span>}
                    </div>
                  ) : (
                    <span className="mobile-card__value">{row.resolutionTime} hours</span>
                  )}
                </div>

                <div className="mobile-card__row">
                  <span className="mobile-card__label">Escalation After</span>
                  {isEditing ? (
                    <div className="mobile-input-group">
                      <input
                        type="number"
                        className={`inline-input ${errors.escalationTime ? "inline-input--error" : ""}`}
                        value={editValues.escalationTime}
                        onChange={(e) => handleInputChange("escalationTime", e.target.value)}
                      />
                      {errors.escalationTime && <span className="error-text">{errors.escalationTime}</span>}
                    </div>
                  ) : (
                    <span className="mobile-card__value">{row.escalationTime} hours</span>
                  )}
                </div>

                <div className="mobile-card__row">
                  <span className="mobile-card__label">Auto Escalation</span>
                  {isEditing ? (
                    <Toggle
                      id={`mob-auto-esc-${row.priority}`}
                      checked={editValues.autoEscalation}
                      onChange={(e) => handleInputChange("autoEscalation", e.target.checked)}
                    />
                  ) : (
                    <span className="mobile-card__value">{row.autoEscalation ? "Enabled" : "Disabled"}</span>
                  )}
                </div>

                <div className="mobile-card__row">
                  <span className="mobile-card__label">Status</span>
                  {isEditing ? (
                    <Toggle
                      id={`mob-status-${row.priority}`}
                      checked={editValues.status === "Active"}
                      onChange={(e) => handleInputChange("status", e.target.checked ? "Active" : "Inactive")}
                    />
                  ) : (
                    <StatusBadge status={row.status} />
                  )}
                </div>
              </div>

              <div className="mobile-card__actions">
                {isEditing ? (
                  <>
                    <Button variant="success" size="sm" onClick={handleSaveRow} fullWidth>
                      Save Row
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCancelEdit} fullWidth>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartEdit(row)}
                    disabled={editingPriority !== null}
                    fullWidth
                  >
                    Edit Settings
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {/* v8 ignore stop */}
    </div>
  );
}
