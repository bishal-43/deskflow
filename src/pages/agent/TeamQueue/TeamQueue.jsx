import { useCallback, useEffect, useRef, useState } from "react";
import { LuSlidersHorizontal, LuChevronDown, LuCheck, LuUsers, LuX } from "react-icons/lu";
import AgentTicketTable from "@/components/agent/AgentTicketTable/AgentTicketTable";
import { useTeamQueue } from "@/hooks/useTeamQueue";
import { assignTicketToAgent } from "@/services/ticketService";
import { fetchMyTeamMembers } from "@/services/userService";
import { fetchCategories } from "@/services/categoryService";
import { showToast } from "@/components/ui/Toast";
import { formatEnumLabel } from "@/utils/formatters";
import { SORT_BY_OPTIONS, SORT_DIR_OPTIONS } from "@/constants/ticketOptions";
import notificationEvents from "@/services/notificationEvents";
import { useAuth } from "@/hooks/useAuth";
import "./TeamQueue.css";

/**
 * TeamQueue
 *
 * Displays all tickets belonging to the authenticated agent's team.
 * Supports:
 *   - Sort & filter popover
 *   - Row selection with checkboxes
 *   - Contextual bulk-assign action bar
 *   - Live SLA countdown
 */
export default function TeamQueue() {
  const { user } = useAuth();

  const {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,
    updatingIds,
    changeStatus,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    setPage,
    retry,
    setTickets,
  } = useTeamQueue();

  const [categoryNameById, setCategoryNameById] = useState(new Map());

  // ── Sort/filter popover ────────────────────────────────────────
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;
    async function loadCategories() {
      try {
        const cats = await fetchCategories();
        if (isCancelled) return;
        const map = new Map();
        cats.forEach((c) => map.set(String(c.id), formatEnumLabel(c.name)));
        setCategoryNameById(map);
      } catch {
        // non-critical
      }
    }
    loadCategories();
    return () => { isCancelled = true; };
  }, []);

  useEffect(() => {
    if (!filterOpen) return;
    function handleOutside(e) {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [filterOpen]);

  // ── Row selection ──────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Clear selection on page change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [page]);

  const handleToggleRow = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setSelectedIds((prev) => {
      const allIds = tickets.map((t) => t.id);
      const allSelected = allIds.every((id) => prev.has(id));
      return allSelected ? new Set() : new Set(allIds);
    });
  }, [tickets]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  // ── Bulk assign ────────────────────────────────────────────────
  const [teamAgents, setTeamAgents] = useState([]);

  useEffect(() => {
    let isCancelled = false;
    async function loadTeamMembers() {
      try {
        const members = await fetchMyTeamMembers();
        if (isCancelled) return;
        if (Array.isArray(members) && members.length > 0) {
          setTeamAgents(members.map((m) => ({ id: String(m.id), label: m.fullName })));
        }
      } catch {
        // non-critical — team member list is optional for bulk assign
      }
    }
    loadTeamMembers();
    return () => { isCancelled = true; };
  }, []);

  const [assignTo, setAssignTo] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  const handleBulkAssign = useCallback(async () => {
    if (!assignTo || selectedIds.size === 0) return;

    setIsAssigning(true);
    const selected = tickets.filter((t) => selectedIds.has(t.id));

    const results = await Promise.allSettled(
      selected.map((t) => assignTicketToAgent(t, assignTo))
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected");

    if (succeeded > 0) {
      const updatedTickets = results
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);
      setTickets((prev) =>
        prev.map((t) => {
          const updated = updatedTickets.find((u) => u.id === t.id);
          return updated ? { ...t, ...updated } : t;
        })
      );
      showToast.success(`${succeeded} ticket${succeeded === 1 ? "" : "s"} assigned.`);
      // Signal notification system — assignment creates a notification for the assignee.
      notificationEvents.emit("ticketMutated");
    }
    if (failed.length > 0) {
      const reason = failed[0]?.reason?.message || "Could not assign the selected tickets.";
      showToast.error(
        succeeded > 0
          ? `${failed.length} ticket${failed.length === 1 ? "" : "s"} could not be assigned.`
          : reason
      );
    }

    setIsAssigning(false);
    clearSelection();
    setAssignTo("");
  }, [assignTo, selectedIds, tickets, setTickets, clearSelection]);

  // ── Derived ────────────────────────────────────────────────────
  const openCount = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "IN_PROGRESS" || t.status === "TRIAGED"
  ).length;

  const activeFilterLabel = (() => {
    const sortLabel = SORT_BY_OPTIONS.find((o) => o.value === sortBy)?.label ?? sortBy;
    const dirLabel = SORT_DIR_OPTIONS.find((o) => o.value === sortDir)?.label ?? sortDir;
    return `${sortLabel} · ${dirLabel}`;
  })();

  const hasSelection = selectedIds.size > 0;

  return (
    <div className="team-queue">
      {/* ── Page header ───────────────────────── */}
      <div className="team-queue__header">
        <div>
          <h1 className="team-queue__title">Team Queue</h1>
          <p className="team-queue__subtitle">
            {isLoading || error
              ? "All tickets assigned to agents in your team."
              : `${totalElements} ticket${totalElements === 1 ? "" : "s"} · ${openCount} open`}
          </p>
        </div>
      </div>

      {/* ── Table surface ─────────────────────── */}
      <div className="team-queue__surface">
        {/* Contextual action bar — visible when rows are selected */}
        {hasSelection && (
          <div className="team-queue__action-bar" role="toolbar" aria-label="Bulk actions">
            <span className="team-queue__selection-count">
              {selectedIds.size} selected
            </span>

            <div className="team-queue__action-bar-right">
              <div className="team-queue__assign-group">
                <LuUsers size={14} className="team-queue__assign-icon" aria-hidden="true" />
                <select
                  className="team-queue__assign-select"
                  value={assignTo}
                  onChange={(e) => setAssignTo(e.target.value)}
                  disabled={isAssigning}
                  aria-label="Select agent to assign"
                >
                  <option value="">Assign to</option>
                  {teamAgents.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="team-queue__assign-btn"
                onClick={handleBulkAssign}
                disabled={!assignTo || isAssigning}
                aria-label={isAssigning ? "Assigning selected tickets…" : "Assign selected tickets to chosen agent"}
                title="Assign selected tickets"
              >
                {isAssigning ? "Assigning…" : "Assign"}
              </button>

              <button
                type="button"
                className="team-queue__clear-btn"
                onClick={clearSelection}
                aria-label="Clear selection"
              >
                <LuX size={13} aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        )}

        {/* Toolbar — always visible */}
        <div className="team-queue__toolbar">
          <span className="team-queue__toolbar-title">All tickets</span>

          <div className="team-queue__filter-wrap" ref={filterRef}>
            <button
              type="button"
              className={`team-queue__filter-btn${filterOpen ? " team-queue__filter-btn--open" : ""}`}
              onClick={() => setFilterOpen((v) => !v)}
              aria-haspopup="dialog"
              aria-expanded={filterOpen}
              aria-label="Sort and filter options"
              title="Sort and filter"
            >
              <LuSlidersHorizontal size={14} aria-hidden="true" />
              <span>Sort &amp; filter</span>
              <LuChevronDown
                size={13}
                aria-hidden="true"
                className={`team-queue__filter-chevron${filterOpen ? " team-queue__filter-chevron--open" : ""}`}
              />
            </button>

            {filterOpen && (
              <div className="team-queue__filter-popover" role="dialog" aria-label="Sort and filter options">
                <p className="team-queue__filter-section-label">Sort by</p>
                <div className="team-queue__filter-options">
                  {SORT_BY_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`team-queue__filter-option${sortBy === o.value ? " team-queue__filter-option--active" : ""}`}
                      onClick={() => setSortBy(o.value)}
                      aria-pressed={sortBy === o.value}
                      aria-label={`Sort by ${o.label}`}
                    >
                      {sortBy === o.value && <LuCheck size={13} aria-hidden="true" />}
                      {o.label}
                    </button>
                  ))}
                </div>

                <div className="team-queue__filter-divider" />

                <p className="team-queue__filter-section-label">Order</p>
                <div className="team-queue__filter-options">
                  {SORT_DIR_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`team-queue__filter-option${sortDir === o.value ? " team-queue__filter-option--active" : ""}`}
                      onClick={() => setSortDir(o.value)}
                      aria-pressed={sortDir === o.value}
                      aria-label={`Order ${o.label}`}
                    >
                      {sortDir === o.value && <LuCheck size={13} aria-hidden="true" />}
                      {o.label}
                    </button>
                  ))}
                </div>

                <div className="team-queue__filter-divider" />
                <p className="team-queue__filter-active-label">{activeFilterLabel}</p>
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <AgentTicketTable
          tickets={tickets}
          isLoading={isLoading}
          error={error}
          updatingIds={updatingIds}
          categoryNameById={categoryNameById}
          page={page}
          totalPages={totalPages}
          emptyMessage="No tickets in your team's queue."
          loadingLabel="Loading team tickets…"
          showAssignee
          showCheckboxes
          selectedIds={selectedIds}
          onToggleRow={handleToggleRow}
          onToggleAll={handleToggleAll}
          onStatusChange={changeStatus}
          onPageChange={setPage}
          onRetry={retry}
          currentUserId={user?.id}
        />
      </div>

    </div>
  );
}
