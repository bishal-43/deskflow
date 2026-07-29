import PropTypes from "prop-types";
import { LuUsers, LuPlus } from "react-icons/lu";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";

export default function TeamList({
  teams,
  selectedTeam,
  isLoading,
  onSelectTeam,
  onOpenCreate,
  onOpenEdit,
  onOpenDelete,
  renderSkeletonTable,
}) {
  return (
    <Card title="Support Teams & Triage Queues">
      <p className="teams-agents__desc">
        Select a team to view assigned members and options.
      </p>

      {isLoading ? (
        renderSkeletonTable(4, 3)
      ) : teams.length === 0 ? (
        <div className="teams-agents__empty-state">
          <div className="teams-agents__empty-illustration">
            <LuUsers className="teams-agents__empty-icon" />
          </div>
          <h3 className="teams-agents__empty-title">No teams found</h3>
          <p className="teams-agents__empty-text">
            Define assignment groups and specify default triage priorities.
          </p>
          <Button size="sm" variant="primary" onClick={onOpenCreate} className="teams-agents__empty-action">
            <LuPlus className="btn-icon" /> Create Team
          </Button>
        </div>
      ) : (
        <div className="teams-agents__table-interactive">
          <table className="teams-agents__custom-table">
            <thead>
              <tr>
                <th>Team Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => (
                <tr
                  key={team.id}
                  onClick={() => onSelectTeam(team)}
                  className={`teams-agents__row-clickable ${
                    selectedTeam?.id === team.id ? "teams-agents__row-clickable--active" : ""
                  }`}
                >
                  <td>
                    <div style={{ fontWeight: "500" }}>{team.name}</div>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                      {team.description || "No description"}
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={team.status || "ACTIVE"} />
                  </td>
                  <td>
                    <div className="teams-agents__row-actions" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="outline" onClick={(e) => onOpenEdit(team, e)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={(e) => onOpenDelete(team, e)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

TeamList.propTypes = {
  teams: PropTypes.array.isRequired,
  selectedTeam: PropTypes.object,
  isLoading: PropTypes.bool.isRequired,
  onSelectTeam: PropTypes.func.isRequired,
  onOpenCreate: PropTypes.func.isRequired,
  onOpenEdit: PropTypes.func.isRequired,
  onOpenDelete: PropTypes.func.isRequired,
  renderSkeletonTable: PropTypes.func.isRequired,
};
