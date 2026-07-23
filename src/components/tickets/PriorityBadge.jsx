import PropTypes from "prop-types";
import StatusBadge from "@/components/ui/StatusBadge";

/**
 * PriorityBadge
 *
 * Wraps the existing StatusBadge to display a priority level (low, medium, high, urgent).
 */
export default function PriorityBadge({ priority }) {
  if (!priority) return null;
  // Normalize and capitalize for visual presentation
  const normalized = priority.toLowerCase();
  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return <StatusBadge status={label} />;
}

PriorityBadge.propTypes = {
  priority: PropTypes.string.isRequired,
};
