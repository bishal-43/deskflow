import PropTypes from "prop-types";
import {
  LuCirclePlus,
  LuUser,
  LuRefreshCw,
  LuCircleCheck,
  LuMessageSquare,
  LuCircleHelp
} from "react-icons/lu";

const ICON_MAP = {
  create: LuCirclePlus,
  assign: LuUser,
  status: LuRefreshCw,
  close: LuCircleCheck,
  resolve: LuCircleCheck,
  comment: LuMessageSquare
};

const ICON_COLOR_MAP = {
  create: "#10b981", // green
  assign: "#3b82f6", // blue
  status: "#f59e0b", // yellow/amber
  close: "#6b7280", // gray
  resolve: "#10b981", // green
  comment: "#8b5cf6" // purple
};

const formatActivityTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export default function ActivityItem({ activity }) {
  const { actor, action, timestamp, icon } = activity;
  const IconComponent = ICON_MAP[icon] || LuCircleHelp;
  const iconColor = ICON_COLOR_MAP[icon] || "var(--color-primary)";

  return (
    <li className="activity-item" style={{
      display: "flex",
      gap: "var(--space-md)",
      position: "relative",
      paddingBottom: "var(--space-lg)"
    }}>
      {/* Visual Timeline Dot/Icon */}
      <div style={{
        zIndex: 2,
        width: "28px",
        height: "28px",
        borderRadius: "var(--radius-pill)",
        backgroundColor: "var(--color-surface)",
        border: `2px solid ${iconColor}`,
        color: iconColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0
      }}>
        <IconComponent style={{ fontSize: "0.95rem" }} />
      </div>

      {/* Activity Details */}
      <div style={{ flexGrow: 1, paddingTop: "2px" }}>
        <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text)" }}>
          <strong style={{ fontWeight: "var(--font-weight-semibold)" }}>{actor}</strong>{" "}
          <span style={{ color: "var(--color-text-secondary)" }}>{action}</span>
        </div>
        <span style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)", display: "block", marginTop: "2px" }}>
          {formatActivityTime(timestamp)}
        </span>
      </div>
    </li>
  );
}

ActivityItem.propTypes = {
  activity: PropTypes.shape({
    id: PropTypes.number.isRequired,
    actor: PropTypes.string.isRequired,
    action: PropTypes.string.isRequired,
    timestamp: PropTypes.string.isRequired,
    icon: PropTypes.string,
  }).isRequired,
};
