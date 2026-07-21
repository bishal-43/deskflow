import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Executive.css";

export default function TopCategories({ categories, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <Card title="TOP ISSUE CATEGORIES THIS WEEK" padding="md">
        <div className="exec-retry-container" role="alert">
          <p className="exec-retry-error">Failed to load issue categories.</p>
          <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
            {error?.message || "An unexpected error occurred."}
          </p>
          <Button onClick={onRetry} variant="secondary" size="sm">
            Retry List
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card title="TOP ISSUE CATEGORIES THIS WEEK" padding="md">
        <div className="exec-skeleton-list">
          <div className="exec-skeleton-item" />
          <div className="exec-skeleton-item" />
          <div className="exec-skeleton-item" />
        </div>
      </Card>
    );
  }

  return (
    <Card title="TOP ISSUE CATEGORIES THIS WEEK" padding="md">
      <div className="issue-list">
        {categories.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-md)", color: "var(--color-text-secondary)" }}>
            No data available
          </div>
        ) : (
          categories.map((issue) => (
            <div key={issue.num} className="issue-row">
              <div className="issue-left">
                <span className="issue-number">{issue.num}</span>
                <span className="issue-title">{issue.title}</span>
              </div>
              <span className="issue-count">{issue.count}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

TopCategories.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      num: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      count: PropTypes.string.isRequired,
    })
  ).isRequired,
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
