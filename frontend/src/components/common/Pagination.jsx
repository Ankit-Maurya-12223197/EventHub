import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  totalEvents,
  limit,
  onPageChange,
  disabled = false,
}) {
  if (totalPages <= 1) {
    return null;
  }

  const startPage = Math.max(
    1,
    Math.min(page - 2, totalPages - 4)
  );

  const endPage = Math.min(
    totalPages,
    startPage + 4
  );

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index
  );

  const firstResult = (page - 1) * limit + 1;

  const lastResult = Math.min(
    page * limit,
    totalEvents
  );

  const buttonClass = `
    flex h-10 min-w-10 items-center
    justify-center rounded-lg border
    border-slate-200 px-3 text-sm
    font-medium transition-colors
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <nav
      aria-label="Event pagination"
      className="
        mt-10 flex flex-col items-center
        justify-between gap-4 sm:flex-row
      "
    >
      <p className="text-sm text-slate-500">
        Showing {firstResult}–{lastResult} of{" "}
        {totalEvents} events
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={`${buttonClass} bg-white hover:bg-slate-50`}
        >
          <ChevronLeft size={18} />
        </button>

        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            aria-label={`Page ${pageNumber}`}
            aria-current={
              page === pageNumber
                ? "page"
                : undefined
            }
            disabled={disabled}
            onClick={() =>
              onPageChange(pageNumber)
            }
            className={`
              ${buttonClass}
              ${
                page === pageNumber
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }
            `}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          disabled={
            disabled || page >= totalPages
          }
          onClick={() => onPageChange(page + 1)}
          className={`${buttonClass} bg-white hover:bg-slate-50`}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
}