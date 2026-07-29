import { LuLayoutDashboard } from "react-icons/lu";
import Card from "@/components/ui/Card";

export default function ExecutiveSummary() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xl)" }}>
      <div>
        <h1 style={{ fontSize: "var(--font-size-2xl)", fontWeight: "var(--font-weight-bold)", margin: 0 }}>Executive Summary</h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-md)", margin: "var(--space-xs) 0 0 0" }}>
          View high-level health metrics, ticket trends, and operational summaries.
        </p>
      </div>

      <Card title="Executive Dashboards">
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-xxl) var(--space-lg)",
          textAlign: "center",
          border: "1px dashed var(--color-border)",
          borderRadius: "var(--radius-lg)",
          backgroundColor: "var(--color-background)"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            backgroundColor: "rgba(59, 130, 246, 0.08)",
            color: "var(--color-primary)",
            marginBottom: "var(--space-md)"
          }}>
            <LuLayoutDashboard size={32} />
          </div>
          <h3 style={{ fontSize: "var(--font-size-lg)", fontWeight: "var(--font-weight-semibold)", margin: "0 0 var(--space-xs) 0" }}>
            Feature Coming Soon
          </h3>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)", maxWidth: "360px", margin: 0, lineHeight: 1.5 }}>
            Executive dashboards, cost-to-resolve estimates, and monthly summary exports are currently under development.
          </p>
        </div>
      </Card>
    </div>
  );
}
