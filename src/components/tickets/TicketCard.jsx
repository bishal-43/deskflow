import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "./PriorityBadge";

const formatDate = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function TicketCard({ ticket, onClick }) {
  const { id, title, status, priority, assignedTo, createdBy, createdAt, description } = ticket;

  return (
    <div onClick={onClick} style={{ cursor: "pointer" }} className="ticket-card-hover">
      <Card padding="md">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-sm)" }}>
          <span style={{ fontSize: "var(--font-size-xs)", fontWeight: "var(--font-weight-bold)", color: "var(--color-text-secondary)" }}>
            Ticket #{id}
          </span>
          <StatusBadge status={status} />
        </div>

        <h4 style={{ fontSize: "var(--font-size-md)", fontWeight: "var(--font-weight-semibold)", marginBottom: "var(--space-sm)" }}>
          {title}
        </h4>

        {description && (
          <p style={{ 
            fontSize: "var(--font-size-sm)", 
            color: "var(--color-text-secondary)", 
            marginBottom: "var(--space-md)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}>
            {description}
          </p>
        )}

        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          paddingTop: "var(--space-sm)", 
          borderTop: "1px solid var(--color-border)",
          fontSize: "var(--font-size-xs)",
          color: "var(--color-text-secondary)"
        }}>
          <div>
            <span>Assigned: </span>
            <span style={{ fontWeight: "var(--font-weight-medium)", color: "var(--color-text)" }}>
              {assignedTo || "Unassigned"}
            </span>
          </div>
          <PriorityBadge priority={priority} />
        </div>
      </Card>
    </div>
  );
}

TicketCard.propTypes = {
  ticket: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    priority: PropTypes.string.isRequired,
    assignedTo: PropTypes.string,
    createdBy: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    description: PropTypes.string,
  }).isRequired,
  onClick: PropTypes.func,
};
