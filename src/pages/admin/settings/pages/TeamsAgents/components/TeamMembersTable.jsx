import PropTypes from "prop-types";
import { LuCircleAlert } from "react-icons/lu";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";

export default function TeamMembersTable({
  teamName,
  members,
  isLoading,
  error,
}) {
  return (
    <Card title={`Members: ${teamName}`}>
      {isLoading ? (
        <div style={{ padding: "var(--space-md)", textAlign: "center" }}>Loading members...</div>
      ) : error ? (
        <div className="teams-agents__callout-info">
          <LuCircleAlert style={{ marginRight: "var(--space-xs)" }} />
          <span>{error}</span>
        </div>
      ) : members.length === 0 ? (
        <div style={{ padding: "var(--space-lg)", textAlign: "center", color: "var(--color-text-secondary)" }}>
          No members assigned to this team.
        </div>
      ) : (
        <ul className="teams-agents__members-list">
          {members.map((member) => (
            <li key={member.id} className="teams-agents__members-item">
              <div>
                <strong>{member.firstName} {member.lastName}</strong>
                <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>{member.email}</div>
              </div>
              <StatusBadge status={member.status || "ACTIVE"} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

TeamMembersTable.propTypes = {
  teamName: PropTypes.string.isRequired,
  members: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
};
