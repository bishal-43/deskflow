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

/**
 * formatFileSize
 *
 * Converts a byte count into a human-readable string.
 *
 * @example formatFileSize(1536) // "1.5 KB"
 */
export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * formatSlaCountdown
 *
 * Returns a concise SLA time display given an ISO/datetime due value:
 *   - Positive remaining → "2d 4h", "3h 12m", "45m", "< 1m"
 *   - Warning (< 2h)     → label + warning: true
 *   - Already breached   → "Breached" (negative remaining time)
 *   - No value           → "—"
 *
 * Callers can use the returned `breached` / `warning` flags to apply
 * a visual style without re-parsing the value.
 *
 * @param {string|null} value - ISO datetime string from the backend (slaDueAt)
 * @returns {{ label: string, breached: boolean, warning: boolean }}
 *
 * @example
 * const { label, breached, warning } = formatSlaCountdown(ticket.slaDueAt);
 */
export function formatSlaCountdown(value) {
  if (!value) return { label: "—", breached: false, warning: false };

  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return { label: "—", breached: false, warning: false };

  const diffMs = due.getTime() - Date.now();

  if (diffMs <= 0) return { label: "Breached", breached: true, warning: false };

  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  // Warning threshold: less than 2 hours remaining
  const warning = totalMinutes < 120;

  if (days > 0) return { label: `${days}d ${hours}h`, breached: false, warning };
  if (hours > 0) return { label: `${hours}h ${minutes}m`, breached: false, warning };
  if (minutes > 0) return { label: `${minutes}m`, breached: false, warning };
  return { label: "< 1m", breached: false, warning: true };
}
