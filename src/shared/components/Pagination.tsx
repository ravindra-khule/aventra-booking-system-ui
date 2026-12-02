import React from 'react';
import { useTranslation } from 'react-i18next';

export interface PaginationProps {
  /** 1-based index of the current page */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Total number of records across all pages */
  totalItems: number;
  /** Items shown per page */
  perPage: number;
  /** 0-based index of the first item on the current page */
  startIndex: number;
  /** 1-based display index of the last item on the current page */
  endIndex: number;
  /** Jump to a specific page */
  onPageChange: (page: number) => void;
  /** Optional: change items per page. When omitted the selector is hidden. */
  onPerPageChange?: (perPage: number) => void;
  /** Selectable page sizes (default [10, 25, 50, 100]) */
  perPageOptions?: number[];
  /** Extra classes for the outer container */
  className?: string;
  /** i18n namespace for labels (default 'admin'; use 'common' on public pages) */
  translationNamespace?: 'admin' | 'common';
}

/** Page numbers to render, collapsing large ranges with ellipses */
const getPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const candidates = [1, 2, current - 1, current, current + 1, total - 1, total];
  const pages = Array.from(new Set(candidates.filter((p) => p >= 1 && p <= total))).sort(
    (a, b) => a - b
  );

  const result: (number | 'ellipsis')[] = [];
  let previous = 0;
  for (const page of pages) {
    if (previous && page - previous > 1) {
      result.push('ellipsis');
    }
    result.push(page);
    previous = page;
  }
  return result;
};

/**
 * Pagination Component
 *
 * Renders a record-count summary, an optional items-per-page selector and
 * page navigation (Previous/Next + numbered pages). Designed to sit inside
 * the existing table footer styling (bg-gray-50 / border-t) and collapses to
 * a compact "Page X of Y" layout on small screens.
 */
export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  startIndex,
  endIndex,
  onPageChange,
  onPerPageChange,
  perPageOptions = [10, 25, 50, 100],
  className = '',
  translationNamespace = 'admin',
}) => {
  const { t } = useTranslation();
  const ns = (key: string) => `${translationNamespace}:${key}`;

  const showingLabel = t(ns('paginationShowing'))
    .replace('{start}', totalItems === 0 ? '0' : String(startIndex + 1))
    .replace('{end}', String(endIndex))
    .replace('{total}', String(totalItems));

  const pageLabel = t(ns('paginationPageOf'))
    .replace('{current}', String(currentPage))
    .replace('{total}', String(totalPages));

  const pages = getPageNumbers(currentPage, totalPages);
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const navButtonClass =
    'px-3 py-1.5 text-xs font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors';
  const pageButtonClass = (active: boolean) =>
    `min-w-[2rem] px-2 py-1.5 text-xs font-medium rounded-md border transition-colors ${
      active
        ? 'bg-blue-600 border-blue-600 text-white'
        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className={`bg-gray-50 px-4 sm:px-6 py-3 border-t border-gray-200 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-xs text-gray-500">{showingLabel}</p>
          {onPerPageChange && (
            <label className="flex items-center gap-1.5 text-xs text-gray-500">
              <select
                value={perPage}
                onChange={(e) => onPerPageChange(Number(e.target.value))}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                aria-label={t(ns('paginationPerPage'))}
              >
                {perPageOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span>{t(ns('paginationPerPage'))}</span>
            </label>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={!canGoPrevious}
              className={navButtonClass}
              aria-label={t(ns('paginationPrevious'))}
            >
              {t(ns('paginationPrevious'))}
            </button>

            {/* Compact indicator on small screens */}
            <span className="px-2 text-xs text-gray-500 sm:hidden">{pageLabel}</span>

            {/* Numbered pages on larger screens */}
            <div className="hidden sm:flex sm:items-center sm:gap-1">
              {pages.map((page, index) =>
                page === 'ellipsis' ? (
                  <span key={`ellipsis-${index}`} className="px-1 text-xs text-gray-400">
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => onPageChange(page)}
                    className={pageButtonClass(page === currentPage)}
                    aria-current={page === currentPage ? 'page' : undefined}
                  >
                    {page}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!canGoNext}
              className={navButtonClass}
              aria-label={t(ns('paginationNext'))}
            >
              {t(ns('paginationNext'))}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
