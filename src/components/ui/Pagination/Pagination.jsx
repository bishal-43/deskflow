import PropTypes from "prop-types";

import Button from "@/components/ui/Button";

import "./Pagination.css";

/**
 * Pagination
 *
 * Prev/next control for server-side (API-driven) pagination. Pairs
 * with a 0-indexed `page`, matching Spring Data's `Pageable` — the
 * caller owns fetching the new page when `onPageChange` fires.
 *
 * @param {number} page - Current page, 0-indexed.
 * @param {number} totalPages
 * @param {(nextPage: number) => void} onPageChange
 *
 * @example
 * <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const isFirstPage = page <= 0;
  const isLastPage = page >= totalPages - 1;

  return (
    <div className="pagination">
      <Button
        variant="outline"
        size="sm"
        disabled={isFirstPage}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>

      <span className="pagination__status">
        Page {page + 1} of {totalPages}
      </span>

      <Button
        variant="outline"
        size="sm"
        disabled={isLastPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}

Pagination.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};
