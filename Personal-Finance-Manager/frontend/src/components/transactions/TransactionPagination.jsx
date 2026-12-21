import { ChevronLeft, ChevronRight } from "lucide-react";

const countFormatter = new Intl.NumberFormat("en-IN");

export default function TransactionPagination({ page, pageSize, totalCount, onPageChange }) {
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const firstShown = (page - 1) * pageSize + 1;
  const lastShown = Math.min(page * pageSize, totalCount);

  return (
    <nav className="transactions-pagination" aria-label="Transaction pages">
      <p className="transactions-pagination__summary">
        Showing {countFormatter.format(firstShown)}–{countFormatter.format(lastShown)} of{" "}
        {countFormatter.format(totalCount)}
      </p>
      {pageCount > 1 && (
        <div className="transactions-pagination__controls">
          <button
            type="button"
            className="button button--secondary button--small"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </button>
          <span className="transactions-pagination__page">
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            className="button button--secondary button--small"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}
