import { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { showToast } from "@/components/ui/Toast";
import { fetchEmployeeTickets } from "@/services/ticketService";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel } from "@/utils/formatters";
import { STATUS_OPTIONS, PRIORITY_OPTIONS, SORT_BY_OPTIONS, SORT_DIR_OPTIONS } from "@/constants/ticketOptions";
import "./Dashboard.css";

const USER_SEED_MAP = {
  "u1000000-0000-0000-0000-000000000001": "Suresh Kumar",
  "u1000000-0000-0000-0000-000000000002": "Ramesh Kumar",
  "u1000000-0000-0000-0000-000000000003": "Diksha Rajpurohit",
  "u1000000-0000-0000-0000-000000000004": "Priya Sharma"
};

export default function EmployeeDashboard() {
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get("tab") === "new-ticket" ? "new-ticket" : "my-tickets";

  const setActiveTab = (tab) => {
    setSearchParams(tab === "new-ticket" ? { tab: "new-ticket" } : {});
  };

  useEffect(() => {
    let active = true;
    Promise.all([fetchEmployeeTickets(), fetchCategories()])
      .then(([ticketsData, catsData]) => {
        if (active) {
          setTickets(ticketsData || []);
          setCategories(catsData || []);
        }
      })
      .catch((err) => {
        if (active) showToast.error(err?.message || "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    if (!cat) return "General";
    return formatEnumLabel(cat.name);
  };

  const COLUMNS = [
    {
      key: "ticketNumber",
      header: "ID",
      render: (value) => <span className="employee-ticket-id">{value}</span>,
    },
    {
      key: "title",
      header: "SUBJECT",
      render: (value, row) => (
        <span
          className="employee-ticket-subject-link"
          onClick={() => navigate(`/tickets/${row.id}`)}
        >
          {value}
        </span>
      ),
    },
    {
      key: "categoryId",
      header: "CATEGORY",
      render: (value) => getCategoryName(value),
    },
    {
      key: "priority",
      header: "PRIORITY",
      render: (value) => <StatusBadge status={formatEnumLabel(value)} />,
    },
    {
      key: "status",
      header: "STATUS",
      render: (value) => <StatusBadge status={formatEnumLabel(value)} />,
    },
  ];

  const visibleTickets = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    const status = selectedStatus.toUpperCase();
    const priority = selectedPriority.toUpperCase();
    const assignee = selectedAssignee.trim().toLowerCase();

    const hasFilters =
      search ||
      status ||
      priority ||
      selectedCategory ||
      assignee;

    const filtered = hasFilters
      ? tickets.filter((ticket) => {
        if (
          search &&
          !ticket.ticketNumber?.toLowerCase().includes(search) &&
          !ticket.title?.toLowerCase().includes(search) &&
          !ticket.description?.toLowerCase().includes(search)
        ) {
          return false;
        }

        if (status && ticket.status?.toUpperCase() !== status) {
          return false;
        }

        if (priority && ticket.priority?.toUpperCase() !== priority) {
          return false;
        }

        if (selectedCategory && ticket.categoryId !== selectedCategory) {
          return false;
        }

        if (assignee) {
          const assigneeName =
            USER_SEED_MAP[ticket.assignedTo]?.toLowerCase() ?? "";

          if (!assigneeName.includes(assignee)) {
            return false;
          }
        }

        return true;
      })
      : tickets;

    const DATE_FIELDS = ["createdAt", "updatedAt", "resolvedAt"];

    return [...filtered].sort((a, b) => {
      const getSortValue = (ticket) => {
        const value = ticket[sortBy];

        if (DATE_FIELDS.includes(sortBy)) {
          return value ? Date.parse(value) : 0;
        }

        return value?.toString().toLowerCase() ?? "";
      };

      const aValue = getSortValue(a);
      const bValue = getSortValue(b);

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;

      return 0;
    });
  }, [
    tickets,
    searchQuery,
    selectedStatus,
    selectedPriority,
    selectedCategory,
    selectedAssignee,
    sortBy,
    sortOrder,
  ]);

  return (
    <>
      <div className="employee-dashboard-header">
        <div className="page-title" style={{ marginBottom: 0 }}>
          <h1 className="page-title__heading">
            {activeTab === "new-ticket" ? "New Ticket" : "My Tickets"}
          </h1>
          <p className="page-title__subtitle">
            {activeTab === "new-ticket"
              ? "Submit a new request to the helpdesk team."
              : "Everything you've submitted, and where it stands."}
          </p>
        </div>

        {activeTab === "my-tickets" && (
          <Button size="sm" onClick={() => setActiveTab("new-ticket")}>
            New Ticket
          </Button>
        )}
      </div>

      <div className="employee-tab-content">
        {activeTab === "my-tickets" ? (
          <Card padding="sm">
            <div className="employee-dashboard-filters">
              <div className="employee-filter-field">
                <Input
                  id="search-filter"
                  label="Search"
                  placeholder="Search by ticket #, title, or desc"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="employee-filter-field">
                <Select
                  id="status-filter"
                  label="Status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  options={STATUS_OPTIONS}
                  placeholder="All statuses"
                />
              </div>
              <div className="employee-filter-field">
                <Select
                  id="priority-filter"
                  label="Priority"
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  options={PRIORITY_OPTIONS}
                  placeholder="All priorities"
                />
              </div>
              <div className="employee-filter-field">
                <Select
                  id="category-filter"
                  label="Category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="All categories"
                />
              </div>
              <div className="employee-filter-field">
                <Input
                  id="assignee-filter"
                  label="Assignee"
                  placeholder="Filter by assignee..."
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                />
              </div>
              <div className="employee-filter-field">
                <Select
                  id="sort-by"
                  label="Sort by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  options={SORT_BY_OPTIONS}
                />
              </div>
              <div className="employee-filter-field">
                <Select
                  id="sort-dir"
                  label="Order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  options={SORT_DIR_OPTIONS}
                />
              </div>
            </div>

            {isLoading ? (
              <Loader label="Loading your tickets..." />
            ) : (
              <Table
                columns={COLUMNS}
                data={visibleTickets}
                emptyMessage="You have no tickets yet."
              />
            )}
          </Card>
        ) : (
          <div>new tickets</div>
        )}
      </div>
    </>
  );
}


