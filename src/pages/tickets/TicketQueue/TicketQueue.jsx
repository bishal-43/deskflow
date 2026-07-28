import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { useTicketQueue } from "@/hooks/useTicketQueue";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel, formatDate } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import { STATUS_OPTIONS, PRIORITY_OPTIONS, SORT_BY_OPTIONS, SORT_DIR_OPTIONS } from "@/constants/ticketOptions";
import "./TicketQueue.css";

export default function TicketQueue() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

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
    retry,
  } = useTicketQueue();

  // Category filter only renders once the backend confirms it has
  // categories to offer - see fetchCategories' doc comment.
  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  const categoryOptions = useMemo(
    () => categories.map((cat) => ({ value: cat.id, label: cat.name })),
    [categories]
  );

  const categoryNameById = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => map.set(String(cat.id), formatEnumLabel(cat.name)));
    return map;
  }, [categories]);

  const columns = useMemo(
    () => [
      { key: "ticketNumber", header: "Ticket #" },
      { key: "title", header: "Title" },
      {
        key: "categoryId",
        header: "Category",
        render: (value, row) => {
          const name = value ? categoryNameById.get(String(value)) : null;
          return name || "—";
        },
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
        key: "assignedTo",
        header: "Assigned",
        render: (value) => (value ? "Assigned" : "Unassigned"),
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
          <Button size="sm" variant="outline" onClick={() => navigate(`${ROUTES.TICKETS}/${id}`)}>
            View
          </Button>
        ),
      },
    ],
    [categoryNameById, navigate]
  );

  const hasActiveFilters = !!(searchInput || status || priority || category || assigneeInput);

  function handleClearFilters() {
    setSearchInput("");
    setStatus("");
    setPriority("");
    setCategory("");
    setAssigneeInput("");
  }

  return (
    <>
      <PageTitle
        title="Ticket Queue"
        subtitle={
          !isLoading && !error
            ? `${totalElements} ticket${totalElements === 1 ? "" : "s"} found.`
            : "Search, filter, and sort all support tickets."
        }
        action={
          <Button onClick={() => navigate(ROUTES.TICKET_NEW)}>
            New Ticket
          </Button>
        }
      />

      <Card padding="sm">
        <div className="ticket-queue-toolbar">
          <Input
            id="ticket-search"
            label="Search"
            placeholder="Search by ticket #, title, or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            fullWidth={false}
          />

          <Select
            id="status-filter"
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={STATUS_OPTIONS}
            placeholder="All statuses"
            fullWidth={false}
          />

          <Select
            id="priority-filter"
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={PRIORITY_OPTIONS}
            placeholder="All priorities"
            fullWidth={false}
          />

          {categoryOptions.length > 0 && (
            <Select
              id="category-filter"
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={categoryOptions}
              placeholder="All categories"
              fullWidth={false}
            />
          )}

          <Input
            id="assignee-filter"
            label="Assignee"
            placeholder="Filter by assignee..."
            value={assigneeInput}
            onChange={(e) => setAssigneeInput(e.target.value)}
            fullWidth={false}
          />

          <Select
            id="sort-by"
            label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_BY_OPTIONS}
            fullWidth={false}
          />

          <Select
            id="sort-dir"
            label="Order"
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value)}
            options={SORT_DIR_OPTIONS}
            fullWidth={false}
          />

          {hasActiveFilters && (
            <div className="ticket-queue-toolbar__clear">
              <button
                type="button"
                className="ticket-queue-clear-btn"
                onClick={handleClearFilters}
                aria-label="Clear all active filters"
                title="Clear all active filters"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <Loader label="Loading tickets..." />
        ) : error ? (
          <div className="ticket-queue-error">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={tickets}
              emptyMessage={
                hasActiveFilters
                  ? "No tickets match your search or filters."
                  : "No tickets yet."
              }
            />

            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
