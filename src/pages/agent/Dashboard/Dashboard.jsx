import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { fetchMyTickets } from "@/services/ticketService";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel, formatSlaCountdown } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import "./Dashboard.css";

const PAGE_SIZE = 10;

export default function AgentDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") ?? 0);

  const [tickets, setTickets] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  // Category UUID → display name map, same approach as TicketQueue
  const [categoryNameById, setCategoryNameById] = useState(new Map());

  useEffect(() => {
    fetchCategories().then((cats) => {
      const map = new Map();
      cats.forEach((c) => map.set(String(c.id), formatEnumLabel(c.name)));
      setCategoryNameById(map);
    });
  }, []);

  const setPage = useCallback(
    (nextPage) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.set("page", String(nextPage));
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    let isCancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);
    setError(null);

    fetchMyTickets({ page, size: PAGE_SIZE, sortBy: "createdAt", sortDir: "desc" })
      .then((result) => {
        if (isCancelled) return;
        setTickets(result.items);
        setTotalPages(result.totalPages);
        setTotalElements(result.totalElements);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(err.message || "Failed to load your tickets. Please try again.");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [page, retryToken]);

  const columns = useMemo(
    () => [
      {
        key: "ticketNumber",
        header: "ID",
        render: (value) => (
          <span className="my-tickets__ticket-number">{value || "—"}</span>
        ),
      },
      {
        key: "title",
        header: "Subject",
        render: (value, row) => (
          <button
            type="button"
            className="my-tickets__subject-link"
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
            <span className="my-tickets__category">{name}</span>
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
                  ? "my-tickets__sla my-tickets__sla--breached"
                  : "my-tickets__sla"
              }
            >
              {label}
            </span>
          );
        },
      },
    ],
    [navigate, categoryNameById]
  );

  const subtitle = isLoading || error
    ? "Tickets currently assigned to you."
    : `${totalElements} ticket${totalElements === 1 ? "" : "s"} assigned to you.`;

  return (
    <>
      <PageTitle title="My Tickets" subtitle={subtitle} />

      <Card padding="sm">
        {isLoading ? (
          <Loader label="Loading your tickets..." />
        ) : error ? (
          <div className="my-tickets__error">
            <p>{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRetryToken((t) => t + 1)}
            >
              Retry
            </Button>
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={tickets}
              emptyMessage="No tickets are currently assigned to you."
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
