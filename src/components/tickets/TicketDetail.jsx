import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "./PriorityBadge";

const formatDate = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export default function TicketDetail({ ticket }) {
  if (!ticket) return null;

  const { id, title, status, priority, assignedTo, createdBy, createdAt, description, updatedAt } = ticket;

  return (
    <Card padding="lg">
      <div className="ticket-detail-header" style={{ marginBottom: "var(--space-lg)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-md)", flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", fontWeight: "var(--font-weight-medium)" }}>
              TICKET #{id}
            </span>
            <h2 style={{ fontSize: "var(--font-size-xl)", fontWeight: "var(--font-weight-bold)", marginTop: "2px" }}>
              {title}
            </h2>
          </div>
          <div style={{ display: "flex", gap: "var(--space-sm)" }}>
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
          </div>
        </div>

        {/* Metadata Details Grid */}
        <div className="ticket-meta-grid" style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
          gap: "var(--space-md)", 
          marginTop: "var(--space-md)",
          paddingTop: "var(--space-md)",
          borderTop: "1px solid var(--color-border)"
        }}>
          <div>
            <span style={{ display: "block", fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
              Assigned Agent
            </span>
            <span style={{ fontSize: "var(--font-size-sm)", fontWeight: "var(--font-weight-medium)" }}>
              {assignedTo || <span style={{ fontStyle: "italic", color: "var(--color-text-secondary)" }}>Unassigned</span>}
            </span>
          </div>
          <div>
            <span style={{ display: "block", fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
              Created By
            </span>
            <span style={{ fontSize: "var(--font-size-sm)", fontWeight: "var(--font-weight-medium)" }}>
              {createdBy}
            </span>
          </div>
          <div>
            <span style={{ display: "block", fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
              Created Date
            </span>
            <span style={{ fontSize: "var(--font-size-sm)" }}>
              {formatDate(createdAt)}
            </span>
          </div>
          {updatedAt && (
            <div>
              <span style={{ display: "block", fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                Last Updated
              </span>
              <span style={{ fontSize: "var(--font-size-sm)" }}>
                {formatDate(updatedAt)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Description Section */}
      <div className="ticket-detail-desc-section" style={{ marginTop: "var(--space-lg)", paddingTop: "var(--space-md)", borderTop: "1px solid var(--color-border)" }}>
        <h4 style={{ fontSize: "var(--font-size-sm)", fontWeight: "var(--font-weight-semibold)", marginBottom: "var(--space-sm)", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-secondary)" }}>
          Description
        </h4>
        <div style={{ 
          fontSize: "var(--font-size-sm)", 
          lineHeight: "var(--line-height-relaxed)", 
          color: "var(--color-text)",
          backgroundColor: "var(--color-background)",
          padding: "var(--space-md)",
          borderRadius: "var(--radius-md)",
          whiteSpace: "pre-wrap"
        }}>
          {description || "No description provided for this ticket."}
        </div>
      </div>
    </Card>
  );
}

TicketDetail.propTypes = {
  ticket: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    priority: PropTypes.string.isRequired,
    assignedTo: PropTypes.string,
    createdBy: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    description: PropTypes.string,
    updatedAt: PropTypes.string,
  }),
};
