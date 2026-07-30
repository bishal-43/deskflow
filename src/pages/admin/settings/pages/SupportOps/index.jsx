import { useMetabaseDashboard } from "@/hooks/useMetabaseDashboard";
import MetabaseDashboard from "@/components/common/MetabaseDashboard";
import "./SupportOps.css";

/**
 * SupportOps
 *
 * Displays the Support Operations Metabase dashboard embedded via a
 * signed JWT URL fetched from the backend.
 *
 * The backend endpoint (GET /api/v1/dashboard/support-operations/embed)
 * generates a short-lived signed JWT so the public Metabase URL is never
 * exposed to the client.
 *
 * Data flow:
 *   1. On mount, `useMetabaseDashboard` calls the backend to get a signed URL.
 *   2. The signed URL is passed to `MetabaseDashboard` which renders the iframe.
 *   3. If the token expires, the user can click "Retry" to fetch a new URL.
 */
export default function SupportOps() {
  const { embedUrl, isLoading, error, refresh } = useMetabaseDashboard();

  return (
    <div className="support-ops">
      {/* Page header */}
      <div className="support-ops__header">
        <h1 className="support-ops__title">Support Operations</h1>
        <p className="support-ops__subtitle">
          Monitor helpdesk activity, ticket trends, and team workload in real time.
        </p>
      </div>

      {/* Embedded Metabase dashboard */}
      <MetabaseDashboard
        embedUrl={embedUrl}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        title="Support Operations Dashboard"
      />
    </div>
  );
}
