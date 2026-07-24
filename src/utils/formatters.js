/**
 * formatEnumLabel
 *
 * Converts a backend enum string (e.g. "IN_PROGRESS") into a
 * human-readable label ("In Progress"). Used before handing status/
 * priority values to `StatusBadge`, whose color map keys on
 * lowercase, space-separated words.
 *
 * @example formatEnumLabel("IN_PROGRESS") // "In Progress"
 */
export function formatEnumLabel(value) {
  if (!value) return "";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Locale-aware date + time string, or "—" when the value is empty. */
export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

/**
 * buildTicketTimeline
 *
 * Per the backend's ticket_queue readiness doc (section "Note on
 * Attachments & History"): there is no separate history endpoint -
 * timeline data is embedded directly on the ticket object via
 * `createdAt`, `firstRespondedAt`, `resolvedAt`, and `closedAt`.
 * This derives a display-ready, chronologically-ordered timeline
 * from those fields (skipping any that are null, i.e. haven't
 * happened yet).
 *
 * @param {object} ticket
 * @returns {{ label: string, timestamp: string }[]}
 */
export function buildTicketTimeline(ticket) {
  if (!ticket) return [];

  const steps = [
    { label: "Ticket created", timestamp: ticket.createdAt },
    { label: "First response", timestamp: ticket.firstRespondedAt },
    { label: "Resolved", timestamp: ticket.resolvedAt },
    { label: "Closed", timestamp: ticket.closedAt },
  ];

  return steps.filter((step) => Boolean(step.timestamp));
}
export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
