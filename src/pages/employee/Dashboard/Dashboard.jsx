import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuSlidersHorizontal, LuSearch, LuX } from "react-icons/lu";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { useTicketQueue } from "@/hooks/useTicketQueue";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel, formatDate } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import { STATUS_OPTIONS, PRIORITY_OPTIONS, SORT_BY_OPTIONS, SORT_DIR_OPTIONS } from "@/constants/ticketOptions";
import "./Dashboard.css";

// Category filter options are loaded separately for the filter popover.
// The table itself uses `categoryName` from each TicketResponse directly,
// so there is no dependency between the filter list and the table display.

const DEFAULT_SORT_BY = "createdAt";
const DEFAULT_SORT_DIR = "desc";

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  // Draft state — only committed on "Apply filters"
  const [draftStatus, setDraftStatus] = useState("");
  const [draftPriority, setDraftPriority] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [draftAssignee, setDraftAssignee] = useState("");
  const [draftSortBy, setDraftSortBy] = useState("createdAt");
  const [draftSortDir, setDraftSortDir] = useState("desc");

  const {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,
    searchInput,
    setSearchInput,
    status,
    setStatus,
    priority,
    setPriority,
    category,
    setCategory,
    assigneeInput,
    setAssigneeInput,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    setPage,
    updateParams,
    retry,
  } = useTicketQueue();

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  // Close popover on outside click
  useEffect(() => {
    if (!filterOpen) return;
    function onOutsideClick(e) {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, [filterOpen]);

  // When popover opens, seed draft from committed values
  function openFilterPopover() {
    setDraftStatus(status);
    setDraftPriority(priority);
    setDraftCategory(category);
    setDraftAssignee(assigneeInput);
    setDraftSortBy(sortBy);
    setDraftSortDir(sortDir);
    setFilterOpen(true);
  }

  function applyFilters() {
    // Batch all param updates in one call so they don't overwrite each other
    updateParams({
      status: draftStatus,
      priority: draftPriority,
      category: draftCategory,
      assignee: draftAssignee,
      sortBy: draftSortBy,
      sortDir: draftSortDir,
      page: 0,
    });
    // Also sync the free-text assignee input state
    setAssigneeInput(draftAssignee);
    setFilterOpen(false);
  }

  function clearFilters() {
    setDraftStatus("");
    setDraftPriority("");
    setDraftCategory("");
    setDraftAssignee("");
    setDraftSortBy("createdAt");
    setDraftSortDir("desc");
    // Batch clear all params in one call
    updateParams({
      status: "",
      priority: "",
      category: "",
      assignee: "",
      sortBy: DEFAULT_SORT_BY,
      sortDir: DEFAULT_SORT_DIR,
      page: 0,
    });
    setAssigneeInput("");
    setFilterOpen(false);
  }

  const categoryOptions = useMemo(
    () => categories.map((cat) => ({ value: cat.id, label: formatEnumLabel(cat.name) })),
    [categories]
  );

  const activeFilterCount = [status, priority, category, assigneeInput].filter(Boolean).length;
  const hasActiveFilters = activeFilterCount > 0;

  const columns = useMemo(
    () => [
      { key: "ticketNumber", header: "Ticket #" },
      { key: "title", header: "Title" },
      {
        // Use categoryName returned directly by the backend instead of
        // doing a client-side lookup against a separately-fetched category list.
        key: "categoryName",
        header: "Category",
        render: (value) => value ? formatEnumLabel(value) : "—",
      },
      {
        key: "priority",
        header: "Priority",
        render: (value) => value && <StatusBadge status={formatEnumLabel(value)} />,
      },
      {
        key: "status",
        header: "Status",
        render: (value) => value && <StatusBadge status={formatEnumLabel(value)} />,
      },
      {
        // Use assignedToName returned directly by the backend instead of
        // showing a generic "Assigned"/"Unassigned" label.
        key: "assignedToName",
        header: "Assigned",
        render: (value) => value || "Unassigned",
      },
      {
        key: "createdAt",
        header: "Created",
        render: (value) => formatDate(value),
      },
      {
        key: "id",
        header: "",
        render: (id) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`${ROUTES.TICKETS}/${id}`)}
            aria-label={`View ticket ${id}`}
          >
            View
          </Button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="my-tickets-page">
      {/* ── Top bar: title + search + filter + new ticket ── */}
      <div className="my-tickets-topbar">
        <div className="my-tickets-topbar__left">
          <h1 className="my-tickets-title">My Tickets</h1>
          {!isLoading && !error && (
            <span className="my-tickets-count">
              {totalElements} ticket{totalElements === 1 ? "" : "s"}
              {hasActiveFilters && <span className="my-tickets-count__filtered"> · filtered</span>}
            </span>
          )}
        </div>

        <div className="my-tickets-topbar__controls">
          {/* Search */}
          <div className="myt-search">
            <LuSearch className="myt-search__icon" size={15} aria-hidden="true" />
            <input
              className="myt-search__input"
              type="search"
              placeholder="Search by ticket #, title…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search tickets"
            />
            {searchInput && (
              <button
                type="button"
                className="myt-search__clear"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
              >
                <LuX size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter button + popover */}
          <div className="myt-filter" ref={filterRef}>
            <button
              type="button"
              className={`myt-filter__btn${hasActiveFilters ? " myt-filter__btn--active" : ""}`}
              onClick={() => (filterOpen ? setFilterOpen(false) : openFilterPopover())}
              aria-label="Toggle filters"
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
            >
              <LuSlidersHorizontal size={15} aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="myt-filter__badge" aria-label={`${activeFilterCount} active filters`}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filterOpen && (
              <div className="myt-filter__popover" role="dialog" aria-label="Filter options">
                <div className="myt-filter__grid">
                  <Select
                    id="fp-status"
                    label="Status"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value)}
                    options={STATUS_OPTIONS}
                    placeholder="All statuses"
                  />
                  <Select
                    id="fp-priority"
                    label="Priority"
                    value={draftPriority}
                    onChange={(e) => setDraftPriority(e.target.value)}
                    options={PRIORITY_OPTIONS}
                    placeholder="All priorities"
                  />
                  {categoryOptions.length > 0 && (
                    <Select
                      id="fp-category"
                      label="Category"
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value)}
                      options={categoryOptions}
                      placeholder="All categories"
                    />
                  )}
                  <div className="myt-filter__field">
                    <label className="myt-filter__label" htmlFor="fp-assignee">Assignee</label>
                    <input
                      id="fp-assignee"
                      className="myt-filter__text-input"
                      type="text"
                      placeholder="Filter by assignee…"
                      value={draftAssignee}
                      onChange={(e) => setDraftAssignee(e.target.value)}
                    />
                  </div>
                  <Select
                    id="fp-sort-by"
                    label="Sort by"
                    value={draftSortBy}
                    onChange={(e) => setDraftSortBy(e.target.value)}
                    options={SORT_BY_OPTIONS}
                  />
                  <Select
                    id="fp-sort-dir"
                    label="Order"
                    value={draftSortDir}
                    onChange={(e) => setDraftSortDir(e.target.value)}
                    options={SORT_DIR_OPTIONS}
                  />
                </div>

                <div className="myt-filter__actions">
                  <button
                    type="button"
                    className="myt-filter__clear-btn"
                    onClick={clearFilters}
                    aria-label="Clear all filters"
                  >
                    Clear all
                  </button>
                  <Button size="sm" onClick={applyFilters} aria-label="Apply selected filters">
                    Apply filters
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* New Ticket */}
          <Button size="sm" onClick={() => navigate(ROUTES.TICKET_NEW)} aria-label="Create new ticket">
            New Ticket
          </Button>
        </div>
      </div>

      {/* ── Table ── */}
      <Card padding="sm">
        {isLoading ? (
          <Loader label="Loading tickets…" />
        ) : error ? (
          <div className="myt-error">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={retry} aria-label="Retry loading tickets">
              Retry
            </Button>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={tickets}
              emptyMessage={
                hasActiveFilters || searchInput
                  ? "No tickets match your search or filters."
                  : "No tickets yet."
              }
            />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
