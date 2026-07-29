import { LuTrendingUp } from "react-icons/lu";
import Card from "@/components/ui/Card";
import "./AgentPerformance.css";

export default function AgentPerformance() {
  return (
    <div className="agent-performance">
      <div>
        <h1 className="agent-performance__title">Agent Performance</h1>
        <p className="agent-performance__subtitle">
          Monitor agent resolution speeds, customer satisfaction rates, and efficiency.
        </p>
      </div>

      <Card title="Performance Analytics">
        <div className="agent-performance__placeholder">
          <div className="agent-performance__icon-wrapper">
            <LuTrendingUp size={32} />
          </div>
          <h3 className="agent-performance__placeholder-title">
            Feature Coming Soon
          </h3>
          <p className="agent-performance__placeholder-desc">
            Agent performance metrics, SLA compliance dashboards, and productivity reports are currently under development.
          </p>
        </div>
      </Card>
    </div>
  );
}
