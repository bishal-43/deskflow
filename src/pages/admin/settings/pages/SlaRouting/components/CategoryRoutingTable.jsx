import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { LuCircleAlert } from "react-icons/lu";

export default function CategoryRoutingTable({
  teams,
  teamCategories,
  isLoading,
  apiError,
  onOpenAssignModal,
}) {
  return (
    <Card title="Category Routing Mapping">
      <p className="sla-routing__desc">
        Map ticket categories to responsible support groups for automatic assignment.
      </p>

      {apiError ? (
        <div className="sla-routing__callout-error">
          <LuCircleAlert />
          <span>{apiError}</span>
        </div>
      ) : isLoading ? (
        <div style={{ textAlign: "center", padding: "var(--space-xl)" }}>Loading routing table...</div>
      ) : teams.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-xl)", color: "var(--color-text-secondary)" }}>
          No teams configured. Configure support teams first.
        </div>
      ) : (
        <div className="sla-routing__table-wrapper">
          <table className="sla-routing__table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Assigned Category</th>
                <th>Description</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => {
                const assignedCat = teamCategories[team.id];
                return (
                  <tr key={team.id}>
                    <td style={{ fontWeight: "600" }}>{team.name}</td>
                    <td>
                      {assignedCat ? (
                        <span className="sla-routing__category-badge">{assignedCat.name || assignedCat}</span>
                      ) : (
                        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" }}>None</span>
                      )}
                    </td>
                    <td style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                      {team.description || "No description"}
                    </td>
                    <td>
                      <span className={`sla-routing__status-badge sla-routing__status-badge--${team.status?.toLowerCase() || "active"}`}>
                        {team.status || "ACTIVE"}
                      </span>
                    </td>
                    <td>
                      <Button size="sm" variant="outline" onClick={() => onOpenAssignModal(team)}>
                        Map Category
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

CategoryRoutingTable.propTypes = {
  teams: PropTypes.array.isRequired,
  teamCategories: PropTypes.object.isRequired,
  isLoading: PropTypes.bool.isRequired,
  apiError: PropTypes.string,
  onOpenAssignModal: PropTypes.func.isRequired,
};
