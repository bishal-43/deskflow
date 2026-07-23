import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import { useConfig } from "@/context/ConfigContext";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Toggle from "@/components/ui/Toggle";
import Select from "@/components/ui/Select";
import {
  LuLogIn,
  LuKey,
  LuLock,
  LuMail,
  LuNetwork,
  LuDownload,
  LuLaptop,
  LuPrinter,
  LuGlobe,
  LuUserCheck,
  LuShieldAlert,
  LuBug,
  LuStar,
  LuZap,
  LuDollarSign,
  LuUsers,
  LuShoppingCart,
  LuPlane,
  LuCircleHelp,
  LuFileText,
  LuSearch,
  LuArrowUpDown,
  LuArrowUp,
  LuArrowDown,
  LuSlidersHorizontal,
} from "react-icons/lu";

// Map icon string to React Icons
const ICON_MAP = {
  Login: LuLogIn,
  Key: LuKey,
  Lock: LuLock,
  Mail: LuMail,
  Network: LuNetwork,
  Software: LuDownload,
  Hardware: LuLaptop,
  Printer: LuPrinter,
  Globe: LuGlobe,
  UserCheck: LuUserCheck,
  ShieldAlert: LuShieldAlert,
  Bug: LuBug,
  Star: LuStar,
  Zap: LuZap,
  Billing: LuDollarSign,
  HR: LuUsers,
  ShoppingCart: LuShoppingCart,
  Plane: LuPlane,
  Help: LuCircleHelp,
  File: LuFileText,
};

const TEAMS = [
  "IT Support",
  "Application Support",
  "Infrastructure",
  "Networking",
  "Engineering",
  "QA",
  "Finance",
  "HR",
  "Operations",
  "Security",
  "Admin",
  "Customer Support",
];

const PRIORITIES = ["Critical", "High", "Medium", "Low"];

export default function CategoryMappingTab() {
  const { draftConfig, updateDraftCategory } = useConfig();
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Sorting State
  const [sortField, setSortField] = useState("category"); // 'category' | 'defaultPriority' | 'assignedTeam' | 'status'
  const [sortDirection, setSortDirection] = useState("asc"); // 'asc' | 'desc'

  const handleStartEdit = (row) => {
    setEditingId(row.id);
    setEditValues({ ...row });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValues({});
  };

  const handleInputChange = (field, val) => {
    setEditValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSaveRow = () => {
    updateDraftCategory(editValues.id, editValues);
    setEditingId(null);
    setEditValues({});
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Pre-formatted options for dropdowns
  const teamOptions = useMemo(() => TEAMS.map((t) => ({ value: t, label: t })), []);
  const priorityOptions = useMemo(() => PRIORITIES.map((p) => ({ value: p, label: p })), []);
  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  // Filtered & Sorted Categories
  const filteredCategories = useMemo(() => {
    let result = [...draftConfig.categories];

    // Search Category
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          c.category.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term)
      );
    }

    // Filter Team
    if (teamFilter) {
      result = result.filter((c) => c.assignedTeam === teamFilter);
    }

    // Filter Priority
    if (priorityFilter) {
      result = result.filter((c) => c.defaultPriority.toLowerCase() === priorityFilter.toLowerCase());
    }

    // Filter Status
    if (statusFilter) {
      result = result.filter((c) => c.status.toLowerCase() === statusFilter.toLowerCase());
    }

    // Sort Result
    result.sort((a, b) => {
      let aVal = a[sortField] || "";
      let bVal = b[sortField] || "";

      if (sortField === "defaultPriority") {
        // Priority weight comparison
        const weights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        aVal = weights[a.defaultPriority] || 0;
        bVal = weights[b.defaultPriority] || 0;
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [draftConfig.categories, searchTerm, teamFilter, priorityFilter, statusFilter, sortField, sortDirection]);

  // Render sort indicators
  const renderSortIndicator = (field) => {
    if (sortField !== field) {
      return <LuArrowUpDown className="sort-icon sort-icon--inactive" />;
    }
    return sortDirection === "asc" ? (
      <LuArrowUp className="sort-icon sort-icon--active" />
    ) : (
      <LuArrowDown className="sort-icon sort-icon--active" />
    );
  };

  return (
    <div className="tab-pane">
      <div className="tab-pane__header">
        <div>
          <h2 className="tab-pane__title">Category Mapping</h2>
          <p className="tab-pane__subtitle">
            Map incoming support categories to specialized support teams and priority configurations.
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="toolbar select-none">
        <div className="toolbar__search">
          <LuSearch className="toolbar__search-icon" />
          <input
            type="text"
            placeholder="Search categories or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="toolbar__search-input"
          />
        </div>

        <div className="toolbar__filters">
          <div className="toolbar__filter-item">
            <Select
              id="team-filter"
              label=""
              placeholder="All Teams"
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              options={teamOptions}
              fullWidth={false}
            />
          </div>

          <div className="toolbar__filter-item">
            <Select
              id="priority-filter"
              label=""
              placeholder="All Priorities"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={priorityOptions}
              fullWidth={false}
            />
          </div>

          <div className="toolbar__filter-item">
            <Select
              id="status-filter"
              label=""
              placeholder="All Statuses"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={statusOptions}
              fullWidth={false}
            />
          </div>
        </div>
      </div>

      {/* Categories Table View */}
      {filteredCategories.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon-wrapper">
            <LuSlidersHorizontal className="empty-state__icon" />
          </div>
          <h3 className="empty-state__title">No Categories Found</h3>
          <p className="empty-state__description">
            Your search filter combination did not match any categories. Try resetting your query.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchTerm("");
              setTeamFilter("");
              setPriorityFilter("");
              setStatusFilter("");
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="table-wrapper select-none">
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => handleSort("category")} className="sortable-header">
                    <span className="header-cell-content">Category {renderSortIndicator("category")}</span>
                  </th>
                  <th>Description</th>
                  <th onClick={() => handleSort("assignedTeam")} className="sortable-header">
                    <span className="header-cell-content">Assigned Team {renderSortIndicator("assignedTeam")}</span>
                  </th>
                  <th>Backup Team</th>
                  <th onClick={() => handleSort("defaultPriority")} className="sortable-header">
                    <span className="header-cell-content">Default Priority {renderSortIndicator("defaultPriority")}</span>
                  </th>
                  <th>Auto Assign</th>
                  <th onClick={() => handleSort("status")} className="sortable-header">
                    <span className="header-cell-content">Status {renderSortIndicator("status")}</span>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((row) => {
                  const isEditing = editingId === row.id;
                  const IconComponent = ICON_MAP[row.icon] || LuFileText;

                  return (
                    <tr key={row.id} className={isEditing ? "table__row--editing" : ""}>
                      <td>
                        <div className="category-cell">
                          <div className="category-icon-wrapper">
                            <IconComponent className="category-cell-icon" />
                          </div>
                          <span className="font-semibold">{row.category}</span>
                        </div>
                      </td>
                      <td className="max-w-xs truncate-2" title={row.description}>
                        {row.description}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            value={editValues.assignedTeam}
                            onChange={(e) => handleInputChange("assignedTeam", e.target.value)}
                            className="inline-select"
                          >
                            {TEAMS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>{row.assignedTeam}</span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            value={editValues.backupTeam}
                            onChange={(e) => handleInputChange("backupTeam", e.target.value)}
                            className="inline-select"
                          >
                            {TEAMS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-secondary">{row.backupTeam}</span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            value={editValues.defaultPriority}
                            onChange={(e) => handleInputChange("defaultPriority", e.target.value)}
                            className="inline-select"
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusBadge status={row.defaultPriority} />
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <Toggle
                            id={`auto-assign-${row.id}`}
                            checked={editValues.autoAssign}
                            onChange={(e) => handleInputChange("autoAssign", e.target.checked)}
                          />
                        ) : (
                          <span className={`status-pill ${row.autoAssign ? "status-pill--success" : "status-pill--secondary"}`}>
                            {row.autoAssign ? "ON" : "OFF"}
                          </span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <Toggle
                            id={`status-cat-${row.id}`}
                            checked={editValues.status === "Active"}
                            onChange={(e) => handleInputChange("status", e.target.checked ? "Active" : "Inactive")}
                          />
                        ) : (
                          <StatusBadge status={row.status} />
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <div className="table-actions">
                            <Button variant="success" size="sm" onClick={handleSaveRow}>
                              Save
                            </Button>
                            <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartEdit(row)}
                            disabled={editingId !== null}
                          >
                            Edit
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          {/* v8 ignore start */}
          <div className="mobile-cards">
            <div className="mobile-sort-bar">
              <label htmlFor="mob-sort" className="mobile-sort-label">Sort by:</label>
              <select
                id="mob-sort"
                value={sortField}
                onChange={(e) => handleSort(e.target.value)}
                className="mobile-sort-select"
              >
                <option value="category">Category Name</option>
                <option value="assignedTeam">Assigned Team</option>
                <option value="defaultPriority">Default Priority</option>
                <option value="status">Status</option>
              </select>
            </div>

            {filteredCategories.map((row) => {
              const isEditing = editingId === row.id;
              const IconComponent = ICON_MAP[row.icon] || LuFileText;

              return (
                <div
                  key={row.id}
                  className={`mobile-card ${isEditing ? "mobile-card--editing" : ""}`}
                >
                  <div className="mobile-card__header">
                    <div className="category-cell">
                      <div className="category-icon-wrapper">
                        <IconComponent className="category-cell-icon" />
                      </div>
                      <span className="mobile-card__title">{row.category}</span>
                    </div>
                    <StatusBadge status={row.status} />
                  </div>

                  <div className="mobile-card__body">
                    <p className="mobile-card__desc">{row.description}</p>

                    <div className="mobile-card__row">
                      <span className="mobile-card__label">Assigned Team</span>
                      {isEditing ? (
                        <select
                          value={editValues.assignedTeam}
                          onChange={(e) => handleInputChange("assignedTeam", e.target.value)}
                          className="inline-select"
                        >
                          {TEAMS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="mobile-card__value">{row.assignedTeam}</span>
                      )}
                    </div>

                    <div className="mobile-card__row">
                      <span className="mobile-card__label">Backup Team</span>
                      {isEditing ? (
                        <select
                          value={editValues.backupTeam}
                          onChange={(e) => handleInputChange("backupTeam", e.target.value)}
                          className="inline-select"
                        >
                          {TEAMS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="mobile-card__value text-secondary">{row.backupTeam}</span>
                      )}
                    </div>

                    <div className="mobile-card__row">
                      <span className="mobile-card__label">Default Priority</span>
                      {isEditing ? (
                        <select
                          value={editValues.defaultPriority}
                          onChange={(e) => handleInputChange("defaultPriority", e.target.value)}
                          className="inline-select"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={row.defaultPriority} />
                      )}
                    </div>

                    <div className="mobile-card__row">
                      <span className="mobile-card__label">Auto Assign</span>
                      {isEditing ? (
                        <Toggle
                          id={`mob-auto-${row.id}`}
                          checked={editValues.autoAssign}
                          onChange={(e) => handleInputChange("autoAssign", e.target.checked)}
                        />
                      ) : (
                        <span className="mobile-card__value">{row.autoAssign ? "Enabled" : "Disabled"}</span>
                      )}
                    </div>

                    <div className="mobile-card__row">
                      <span className="mobile-card__label">Status</span>
                      {isEditing ? (
                        <Toggle
                          id={`mob-status-cat-${row.id}`}
                          checked={editValues.status === "Active"}
                          onChange={(e) => handleInputChange("status", e.target.checked ? "Active" : "Inactive")}
                        />
                      ) : (
                        <span className="mobile-card__value">{row.status}</span>
                      )}
                    </div>
                  </div>

                  <div className="mobile-card__actions">
                    {isEditing ? (
                      <>
                        <Button variant="success" size="sm" onClick={handleSaveRow} fullWidth>
                          Save Mapping
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleCancelEdit} fullWidth>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartEdit(row)}
                        disabled={editingId !== null}
                        fullWidth
                      >
                        Edit Mapping
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {/* v8 ignore stop */}
        </>
      )}
    </div>
  );
}
