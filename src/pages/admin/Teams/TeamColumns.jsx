/* eslint-disable react-refresh/only-export-components */
import StatusBadge from "@/components/ui/StatusBadge";
import "./Teams.css";

export const TEAM_COLUMNS = [
  {
    key: "name",
    header: "NAME",
    render: (val) => <span className="team-cell-name">{val}</span>,
  },
  {
    key: "team",
    header: "TEAM",
  },
  {
    key: "openTickets",
    header: "OPEN TICKETS",
    render: (val) => <span className="team-cell-tickets">{val}</span>,
  },
  {
    key: "status",
    header: "STATUS",
    render: (val) => <StatusBadge status={val} />,
  },
];

export default TEAM_COLUMNS;
