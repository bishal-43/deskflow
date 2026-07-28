import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { useTeamQueue } from "@/hooks/useTeamQueue";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel, formatSlaCountdown } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import { SORT_BY_OPTIONS, SORT_DIR_OPTIONS } from "@/constants/ticketOptions";
import "./TeamQueue.css";

/**
 * TeamQueue
 *
 * Displays all tickets belonging to the authenticated agent's team.
 * The backend resolves the team from the JWT automatically — no
 * teamId parameter is sent for the AGENT role.
 *
 * Supports server-side pagination and sorting. Provides loading,
 * empty, and error states consistent with the rest of the app.
 */
export default function TeamQueue() {
  const navigate = useNavigate();

  const {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    setPage,
    retry,
  } = useTeamQueue();

  // Category UUID → display name map, same approach as TicketQueue
  const [categoryNameById, setCategoryNameById] = useState(new Map());

  useEffect(() => {
    fetchCategories().then((cats) => {
      const map = new Map();
      cats.forEach((c) => map.set(String(c.id), formatEnumLabel(c.name)));
      setCategoryNameById(map);
    });
  }, []);

  const columns = useMemo(
    () => [
      {
        key: "ticketNumber",
        header: "ID",
        render: (value) => (
          <span className="team-queue__ticket-number">{value || "—"}</span>
        ),
      },
      {
        key: "title",
        header: "Subject",
        render: (value, row) => (
          <button
            type="button"
            className="team-queue__subject-link"
            onClick={() => navigate(`${ROUTES.TICKETS}/${row.id}`)}
          >
            {value || "—"}
          </button>
        ),
      },
      {
        key: "categoryId",
        header: "Category",
        render: (value) => {
          const name = value ? categoryNameById.get(String(value)) : null;
          return name ? (
            <span className="team-queue__category">{name}</span>
          ) : "—";
        },
      },
      {
        key: "priority",
        header: "Priority",
        render: (value) =>
          value ? <StatusBadge status={formatEnumLabel(value)} /> : "—",
      },
      {
        key: "status",
        header: "Status",
        render: (value) =>
          value ? <StatusBadge status={formatEnumLabel(value)} /> : "—",
      },
      {
        key: "slaDueAt",
        header: "SLA",
        render: (value) => {
          const { label, breached } = formatSlaCountdown(value);
          return (
            <span
              className={
                breached
                  ? "team-queue__sla team-queue__sla--breached"
                  : "team-queue__sla"
              }
            >
              {label}
            </span>
          );
        },
      },
      {
        key: "assignedTo",
        header: "Assignee",
        render: (value) =>
          value ? (
            value
          ) : (
            <span className="team-queue__unassigned">Unassigned</span>
          ),
      },
    ],
    [navigate, categoryNameById]
  );

  const subtitle = isLoading || error
    ? "All tickets assigned to agents in your team."
    : `${totalElements} ticket${totalElements === 1 ? "" : "s"} in your team's queue.`;

  return (
    <>
      <PageTitle title="Team Queue" subtitle={subtitle} />

      <Card padding="sm">
        <div className="team-queue-toolbar">
          <Select
            id="tq-sort-by"
            label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_BY_OPTIONS}
            fullWidth={false}
          />

          <Select
            id="tq-sort-dir"
            label="Order"
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value)}
            options={SORT_DIR_OPTIONS}
            fullWidth={false}
          />
        </div>

        {isLoading ? (
          <Loader label="Loading team tickets..." />
        ) : error ? (
          <div className="team-queue-error">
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
              emptyMessage="No tickets in your team's queue."
            />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </>
  );
}
