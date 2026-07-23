import PropTypes from "prop-types";
import Table from "@/components/ui/Table";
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

export default function TicketTable({ tickets, onRowClick }) {
  const columns = [
    {
      key: "id",
      header: "TICKET ID",
      render: (val) => (
        <span style={{ fontWeight: "var(--font-weight-semibold)", color: "var(--color-primary)" }}>
          #{val}
        </span>
      ),
    },
    {
      key: "title",
      header: "TITLE",
      render: (val) => (
        <span style={{ fontWeight: "var(--font-weight-medium)" }}>
          {val}
        </span>
      ),
    },
    {
      key: "status",
      header: "STATUS",
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: "priority",
      header: "PRIORITY",
      render: (val) => <PriorityBadge priority={val} />,
    },
    {
      key: "assignedTo",
      header: "ASSIGNED TO",
      render: (val) => val || <span style={{ color: "var(--color-text-secondary)", fontStyle: "italic" }}>Unassigned</span>,
    },
    {
      key: "createdBy",
      header: "CREATED BY",
    },
    {
      key: "createdAt",
      header: "CREATED DATE",
      render: (val) => formatDate(val),
    },
  ];

  return (
    <Table
      columns={columns}
      data={tickets}
      emptyMessage="No tickets found matching current filters."
      onRowClick={onRowClick}
    />
  );
}

TicketTable.propTypes = {
  tickets: PropTypes.arrayOf(PropTypes.object).isRequired,
  onRowClick: PropTypes.func,
};
