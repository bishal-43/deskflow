/* eslint-disable react-refresh/only-export-components */
import StatusBadge from "@/components/ui/StatusBadge";
import "@/pages/agent/Queue/Queue.css";

export const MY_TICKETS_COLUMNS = [
  {
    key: "id",
    header: "ID",
    render: (val) => <span className="ticket-id-num" style={{ fontSize: "var(--font-size-xs)" }}>{val}</span>,
  },
  {
    key: "subject",
    header: "SUBJECT",
    render: (val, row) => (
      <span className="queue-subject-title">{row.subject}</span>
    ),
  },
  {
    key: "category",
    header: "CATEGORY",
    render: (val) => <span className="category-badge">{val}</span>,
  },
  {
    key: "priority",
    header: "PRIORITY",
    render: (val) => <StatusBadge status={val} />,
  },
  {
    key: "status",
    header: "STATUS",
    render: (val) => <StatusBadge status={val} />,
  },
  {
    key: "sla",
    header: "SLA",
    render: (val, row) => {
      const isClosed = row.status === "Resolved" || row.slaText === "Closed" || row.slaText === "Resolved";
      
      if (isClosed) {
        return (
          <div className="sla-cell-container">
            <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="9" stroke="var(--color-success)" strokeWidth="2.5" fill="none" />
              <path d="M20 6L9 17L4 12" stroke="var(--color-success)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ color: "var(--color-success)" }}>Closed</span>
          </div>
        );
      }

      let strokeColor = "var(--color-primary)";
      let textColor = "var(--color-text-secondary)";

      if (row.priority === "Urgent") {
        strokeColor = "var(--color-danger)";
        textColor = "var(--color-danger)";
      } else if (row.priority === "High") {
        strokeColor = "var(--color-warning)";
        textColor = "var(--color-warning)";
      }

      const pct = row.slaPercentage || 50;
      const radius = 9;
      const circ = 2 * Math.PI * radius;
      const strokeDashoffset = circ - (pct / 100) * circ;

      return (
        <div className="sla-cell-container">
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r={radius} stroke="var(--color-border)" strokeWidth="2.5" fill="none" />
            <circle
              className="sla-circle-ring"
              cx="12"
              cy="12"
              r={radius}
              stroke={strokeColor}
              strokeWidth="2.5"
              fill="none"
              strokeDasharray={circ}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span style={{ color: textColor }}>{row.slaText}</span>
        </div>
      );
    },
  },
];

export default MY_TICKETS_COLUMNS;
