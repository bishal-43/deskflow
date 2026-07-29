import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import { LuSettings } from "react-icons/lu";

export default function EmptyState({ title, subtitle }) {
  return (
    <Card title={title}>
      <div className="sla-routing__placeholder-box">
        <LuSettings className="sla-routing__placeholder-icon" />
        <h4>Backend API not yet available.</h4>
        <p>{subtitle}</p>
      </div>
    </Card>
  );
}

EmptyState.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
};
