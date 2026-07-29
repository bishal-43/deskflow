import { Component } from "react";
import PropTypes from "prop-types";
import { LuRefreshCw, LuTriangleAlert } from "react-icons/lu";
import "./ErrorBoundary.css";

/**
 * ErrorBoundary
 *
 * Class component required by React's error boundary API.
 * Catches render errors in its subtree and shows a friendly
 * fallback instead of letting the crash propagate up and
 * unmount the entire application.
 *
 * Usage:
 *   <ErrorBoundary>
 *     <SomePageComponent />
 *   </ErrorBoundary>
 *
 * Custom fallback:
 *   <ErrorBoundary fallback={<p>Something went wrong.</p>}>
 *     ...
 *   </ErrorBoundary>
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log to console in development — swap for a real error reporting
    // service (e.g. Sentry) when available.
    console.error("[ErrorBoundary] Caught render error:", error, info);
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
  }

  render() {
    const { hasError } = this.state;
    const { children, fallback } = this.props;

    if (!hasError) return children;

    // Allow a custom fallback UI
    if (fallback) return fallback;

    return (
      <div className="error-boundary" role="alert">
        <div className="error-boundary__icon-wrapper" aria-hidden="true">
          <LuTriangleAlert size={32} />
        </div>
        <h2 className="error-boundary__title">Something went wrong</h2>
        <p className="error-boundary__message">
          This page encountered an unexpected error. Please try again or
          contact support if the problem persists.
        </p>
        <button
          type="button"
          className="error-boundary__retry-btn"
          onClick={this.handleReset}
          aria-label="Try again"
        >
          <LuRefreshCw size={16} aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  /** Optional custom fallback UI. If omitted, the default error card is shown. */
  fallback: PropTypes.node,
};
