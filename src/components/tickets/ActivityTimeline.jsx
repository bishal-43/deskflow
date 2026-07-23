import PropTypes from "prop-types";
import ActivityItem from "./ActivityItem";

export default function ActivityTimeline({ activities }) {
  if (activities.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "var(--space-lg) 0", color: "var(--color-text-secondary)" }}>
        No activity logged yet.
      </div>
    );
  }

  return (
    <div className="activity-timeline-container" style={{ position: "relative" }}>
      {/* Vertical line connector thread */}
      <div 
        style={{
          position: "absolute",
          left: "13px",
          top: "14px",
          bottom: "28px",
          width: "2px",
          backgroundColor: "var(--color-border)",
          zIndex: 1
        }} 
      />

      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {activities.map((activity) => (
          <ActivityItem key={activity.id} activity={activity} />
        ))}
      </ul>
    </div>
  );
}

ActivityTimeline.propTypes = {
  activities: PropTypes.arrayOf(PropTypes.object).isRequired,
};
