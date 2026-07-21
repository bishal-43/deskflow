/* eslint-disable react-refresh/only-export-components */
import "./Performance.css";

export const PERFORMANCE_COLUMNS = [
  {
    key: "name",
    header: "NAME",
    render: (val) => <span className="performance-cell-name">{val}</span>,
  },
  {
    key: "resolved",
    header: "RESOLVED",
    render: (val) => <span className="performance-cell-resolved">{val}</span>,
  },
  {
    key: "avgFrt",
    header: "AVG FRT",
  },
  {
    key: "avgMttr",
    header: "AVG MTTR",
  },
  {
    key: "csat",
    header: "CSAT",
    render: (val) => <span className="performance-cell-csat">{val}</span>,
  },
];

export default PERFORMANCE_COLUMNS;
