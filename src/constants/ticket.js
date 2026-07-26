/**
 * Shared ticket enum options, matching the backend's documented
 * `status`/`priority` enums exactly (DeskFlow API Documentation
 * v1.2, section 3 - TicketRequest / TicketResponse). Used by both
 * the Ticket Queue filters and the Ticket Submission form so the two
 * never drift apart.
 */
export const STATUS_OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "TRIAGED", label: "Triaged" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export const TICKET_TITLE_MAX_LENGTH = 255;
