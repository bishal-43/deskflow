import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from "recharts";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Operations.css";

export default function TicketVolumeChart({ volume, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <Card title="TICKET VOLUME - LAST 7 DAYS" padding="md">
        <div className="ops-retry-container" role="alert">
          <p className="ops-retry-error">Failed to load volume chart.</p>
          <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
            {error?.message || "An unexpected error occurred."}
          </p>
          <Button onClick={onRetry} variant="secondary" size="sm">
            Retry Chart
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card title="TICKET VOLUME - LAST 7 DAYS" padding="md">
        <div className="ops-skeleton-chart" />
      </Card>
    );
  }

  return (
    <Card title="TICKET VOLUME - LAST 7 DAYS" padding="md">
      <div className="ops-chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={volume} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <XAxis
              dataKey="label"
              stroke="var(--color-text-secondary)"
              tickLine={false}
              axisLine={false}
              fontSize={12}
              dy={10}
            />
            <YAxis hide domain={[0, "dataMax + 20"]} />
            <Tooltip
              cursor={{ fill: "var(--color-background)", opacity: 0.4 }}
              contentStyle={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
                borderRadius: "var(--radius-md)",
                color: "var(--color-text)",
                fontFamily: "var(--font-family)",
                fontSize: "var(--font-size-sm)",
                boxShadow: "var(--shadow-md)",
              }}
              labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
            />
            <Bar dataKey="value" fill="var(--color-primary)" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {volume.map((entry, index) => {
                const isActive = entry.active || entry.label === "Thu";
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={isActive ? "var(--color-primary-hover)" : "var(--color-primary)"}
                    opacity={isActive ? 1 : 0.8}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

TicketVolumeChart.propTypes = {
  volume: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
      active: PropTypes.bool,
    })
  ).isRequired,
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
