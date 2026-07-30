import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import Loader from "@/components/ui/Loader";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import { useLiveSla } from "@/hooks/useLiveSla";
import { formatEnumLabel, formatSlaCountdown } from "@/utils/formatters";
import { STATUS_OPTIONS } from "@/constants/ticket";
import { ROUTES } from "@/constants/routes";
import "./AgentTicketTable.css";

/* ── Helpers ─────────────────────────────────────────────────────── */

function getInitials(value) {
  if (!value) return "?";
  if (/^[0-9a-f]{8}-/i.test(String(value))) return "?";
  const parts = String(value).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getAvatarHue(value) {
  if (!value) return 210;
  let hash = 0;
  for (let i = 0; i < String(value).length; i++) {
    hash = String(value).charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

function splitTicketNumber(value) {
  if (!value) return { prefix: "—", number: "" };
  const match = String(value).match(/^([A-Z]+-\d{4}-)(\d+)$/);
  if (match) return { prefix: match[1], number: match[2] };
  const lastDash = String(value).lastIndexOf("-");
  if (lastDash > 0) {
    return { prefix: value.slice(0, lastDash + 1), number: value.slice(lastDash + 1) };
  }
  return { prefix: value, number: "" };
}

/* ── Main component ──────────────────────────────────────────────── */

/**
 * AgentTicketTable
 *
 * Shared paginated ticket table for My Tickets and Team Queue.
 *
 * - Status cell shows an inline <select> for one-click status change
 *   when `onStatusChange` is provided; falls back to a read-only badge.
 * - When `currentUserId` is provided, the status dropdown is only shown
 *   for tickets assigned to that user (used in Team Queue).
 * - Clicking a row navigates to ticket detail.
 * - Optional checkbox column for bulk selection (My Tickets).
 * - Assignee column shown only when `showAssignee` is true (Team Queue).
 */
export default function AgentTicketTable({
  tickets,
  isLoading,
  error,
  updatingIds,
  categoryNameById,
  page,
  totalPages,
  emptyMessage,
  loadingLabel,
  showAssignee = false,
  showCheckboxes = false,
  selectedIds,
  onToggleRow,
  onToggleAll,
  onStatusChange,
  onPageChange,
  onRetry,
  currentUserId,
}) {
  const navigate = useNavigate();
  useLiveSla();

  // Build header list
  const headers = [
    ...(showCheckboxes ? ["__checkbox"] : []),
    "ID", "Subject", "Category", "Priority", "Status", "SLA",
    ...(showAssignee ? ["Assignee"] : []),
  ];

  const allSelected =
    tickets.length > 0 && tickets.every((t) => selectedIds?.has(t.id));
  const someSelected =
    !allSelected && tickets.some((t) => selectedIds?.has(t.id));

  if (isLoading) {
    return <div className="att__state"><Loader label={loadingLabel} /></div>;
  }

  if (error) {
    return (
      <div className="att__state att__state--error">
        <p className="att__state-msg">{error}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="att">
      <div className="att__scroll">
        <table className="att__table">
          <thead>
            <tr>
              {headers.map((h, i) => {
                if (h === "__checkbox") {
                  return (
                    <th key="cb" className="att__th att__th--cb">
                      <input
                        type="checkbox"
                        className="att__checkbox"
                        checked={allSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = someSelected;
                        }}
                        onChange={onToggleAll}
                        aria-label="Select all tickets"
                      />
                    </th>
                  );
                }
                return (
                  <th key={h || i} className="att__th">{h}</th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {tickets.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="att__empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => {
                const { prefix, number } = splitTicketNumber(ticket.ticketNumber);
                const categoryName = ticket.categoryId
                  ? categoryNameById.get(String(ticket.categoryId))
                  : null;
                const { label: slaLabel, breached, warning } = formatSlaCountdown(ticket.slaDueAt);
                const slaMod = breached ? "breached" : warning ? "warning" : "ok";
                const assigneeName = ticket.assignedToName ?? ticket.assignedTo;
                const hue = getAvatarHue(assigneeName);
                const initials = getInitials(assigneeName);
                const isUpdating = updatingIds.has(ticket.id);
                const isSelected = selectedIds?.has(ticket.id) ?? false;
                // When currentUserId is set (Team Queue), only allow status
                // change for tickets assigned to the current agent.
                const canChangeStatus =
                  onStatusChange &&
                  (!currentUserId || String(ticket.assignedTo) === String(currentUserId));

                return (
                  <tr
                    key={ticket.id}
                    className={[
                      "att__row",
                      isUpdating ? "att__row--updating" : "",
                      isSelected ? "att__row--selected" : "",
                    ].filter(Boolean).join(" ")}
                    role="button"
                    tabIndex={0}
                    aria-label={`View ticket ${ticket.ticketNumber ?? ticket.id}`}
                    onClick={() => navigate(`${ROUTES.TICKETS}/${ticket.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`${ROUTES.TICKETS}/${ticket.id}`);
                      }
                    }}
                  >
                    {/* Checkbox */}
                    {showCheckboxes && (
                      <td
                        className="att__td att__td--cb"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className="att__checkbox"
                          checked={isSelected}
                          onChange={() => onToggleRow(ticket.id)}
                          aria-label={`Select ticket ${ticket.ticketNumber}`}
                        />
                      </td>
                    )}

                    {/* ID */}
                    <td className="att__td att__td--id">
                      <span className="att__id-prefix">{prefix}</span>
                      {number && <span className="att__id-number">{number}</span>}
                    </td>

                    {/* Subject */}
                    <td className="att__td att__td--subject">
                      <span className="att__subject">{ticket.title || "—"}</span>
                    </td>

                    {/* Category */}
                    <td className="att__td att__td--category">
                      {categoryName
                        ? <span className="att__category-pill">{categoryName}</span>
                        : <span className="att__dim">—</span>
                      }
                    </td>

                    {/* Priority */}
                    <td className="att__td att__td--priority">
                      {ticket.priority
                        ? <StatusBadge status={formatEnumLabel(ticket.priority)} />
                        : <span className="att__dim">—</span>
                      }
                    </td>

                    {/* Status */}
                    <td
                      className="att__td att__td--status"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {canChangeStatus ? (
                        <div className={`att__status-wrap${isUpdating ? " att__status-wrap--updating" : ""}`}>
                          <select
                            className={`att__status-select att__status-select--${(ticket.status ?? "OPEN").toLowerCase()}`}
                            value={ticket.status ?? ""}
                            disabled={isUpdating}
                            onChange={(e) => onStatusChange(ticket, e.target.value)}
                            aria-label={`Change status of ticket ${ticket.ticketNumber}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        ticket.status
                          ? <StatusBadge status={formatEnumLabel(ticket.status)} />
                          : <span className="att__dim">—</span>
                      )}
                    </td>

                    {/* SLA */}
                    <td className="att__td att__td--sla">
                      <span className={`att__sla att__sla--${slaMod}`}>
                        <span className={`att__sla-dot att__sla-dot--${slaMod}`} aria-hidden="true" />
                        {slaLabel}
                      </span>
                    </td>

                    {/* Assignee — Team Queue only */}
                    {showAssignee && (
                      <td className="att__td att__td--assignee">
                        {ticket.assignedTo ? (
                          <span
                            className="att__avatar"
                            style={{ "--hue": hue }}
                            title={assigneeName ?? String(ticket.assignedTo)}
                          >
                            {initials}
                          </span>
                        ) : (
                          <span className="att__dim">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="att__footer">
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      </div>
    </div>
  );
}

AgentTicketTable.propTypes = {
  tickets: PropTypes.arrayOf(PropTypes.object).isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  updatingIds: PropTypes.instanceOf(Set).isRequired,
  categoryNameById: PropTypes.instanceOf(Map).isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  emptyMessage: PropTypes.string.isRequired,
  loadingLabel: PropTypes.string.isRequired,
  showAssignee: PropTypes.bool,
  showCheckboxes: PropTypes.bool,
  selectedIds: PropTypes.instanceOf(Set),
  onToggleRow: PropTypes.func,
  onToggleAll: PropTypes.func,
  onStatusChange: PropTypes.func,
  onPageChange: PropTypes.func.isRequired,
  onRetry: PropTypes.func.isRequired,
  currentUserId: PropTypes.string,
};
