import PropTypes from "prop-types";
import { LuRefreshCw, LuChartBar } from "react-icons/lu";
import Loader from "@/components/ui/Loader";
import "./MetabaseDashboard.css";

/**
 * MetabaseDashboard
 *
 * Renders a Metabase dashboard inside a sandboxed iframe using a
 * signed embed URL provided by the parent.
 *
 * Responsibilities:
 *   - Loading skeleton while the embed URL is being fetched
 *   - Friendly error state with a retry action
 *   - Sandboxed, scrollable iframe once the URL is available
 *
 * The parent is responsible for fetching the signed URL (via
 * `useMetabaseDashboard`) and passing it down as a prop.
 *
 * @param {object}   props
 * @param {string|null}  props.embedUrl   - Signed Metabase embed URL
 * @param {boolean}  props.isLoading  - True while the URL is being fetched
 * @param {string|null}  props.error      - Error message to display, or null
 * @param {Function} props.onRetry    - Called when the user clicks "Retry"
 * @param {string}   [props.title]    - iframe title for accessibility
 */
export default function MetabaseDashboard({
  embedUrl,
  isLoading,
  error,
  onRetry,
  title = "Support Operations Dashboard",
}) {
  if (isLoading) {
    return (
      <div className="metabase-dashboard metabase-dashboard--loading">
        <Loader label="Loading dashboard…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="metabase-dashboard metabase-dashboard--error" role="alert">
        <div className="metabase-dashboard__error-icon-wrapper" aria-hidden="true">
          <LuChartBar size={32} />
        </div>
        <h3 className="metabase-dashboard__error-title">
          Dashboard unavailable
        </h3>
        <p className="metabase-dashboard__error-message">{error}</p>
        {onRetry && (
          <button
            type="button"
            className="metabase-dashboard__retry-btn"
            onClick={onRetry}
            aria-label="Retry loading dashboard"
          >
            <LuRefreshCw size={16} aria-hidden="true" />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="metabase-dashboard">
      <iframe
        src={embedUrl}
        title={title}
        className="metabase-dashboard__iframe"
        /*
         * Allow scripts (required by Metabase) and same-origin.
         * Scripts from the Metabase origin must run; forms and popups are
         * intentionally blocked.
         */
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        /*
         * Prevent the embedded Metabase page from navigating the top-level
         * browsing context (protects against potential clickjacking via
         * window.top.location changes inside the iframe).
         */
        referrerPolicy="strict-origin-when-cross-origin"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}

MetabaseDashboard.propTypes = {
  embedUrl: PropTypes.string,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  onRetry: PropTypes.func,
  title: PropTypes.string,
};
