import { useCallback, useEffect, useMemo, useState } from 'react';

export interface UsePaginationOptions {
  /** Initial items per page (default 10) */
  perPage?: number;
  /** Values that should reset pagination to page 1 when they change (e.g. search/filter state) */
  resetDeps?: unknown[];
}

export interface UsePaginationResult<T> {
  /** 1-based index of the current page */
  currentPage: number;
  /** Items shown per page */
  perPage: number;
  /** Total number of pages (always >= 1) */
  totalPages: number;
  /** Total number of items across all pages */
  totalItems: number;
  /** Slice of `items` for the current page */
  paginatedItems: T[];
  /** 0-based index of the first item on the current page */
  startIndex: number;
  /** 1-based display index of the last item on the current page */
  endIndex: number;
  /** Jump to a specific page (clamped to the valid range) */
  setCurrentPage: (page: number) => void;
  /** Change items per page (resets to page 1) */
  setPerPage: (perPage: number) => void;
  /** Convenience: go to the previous page */
  goToPreviousPage: () => void;
  /** Convenience: go to the next page */
  goToNextPage: () => void;
}

/**
 * Custom hook for paginating an array of items.
 *
 * Filtering/search should be applied to the full dataset first and the
 * resulting array passed in here so pagination always reflects the
 * filtered records, including accurate totals.
 *
 * @example
 * const { paginatedItems, ...pagination } = usePagination(filteredBookings, {
 *   perPage: 10,
 *   resetDeps: [search, statusFilter],
 * });
 */
export const usePagination = <T,>(
  items: T[],
  options: UsePaginationOptions = {}
): UsePaginationResult<T> => {
  const { perPage: initialPerPage = 10, resetDeps = [] } = options;

  const [currentPage, setCurrentPageState] = useState(1);
  const [perPage, setPerPageState] = useState(initialPerPage);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));

  // Keep the current page in range when the dataset shrinks (e.g. deleting rows)
  useEffect(() => {
    setCurrentPageState((page) => Math.min(Math.max(1, page), totalPages));
  }, [totalPages]);

  // Reset to the first page whenever search/filter dependencies change
  const resetKey = JSON.stringify(resetDeps);
  useEffect(() => {
    setCurrentPageState(1);
  }, [resetKey]);

  const setCurrentPage = useCallback(
    (page: number) => {
      setCurrentPageState(Math.min(Math.max(1, page), totalPages));
    },
    [totalPages]
  );

  const setPerPage = useCallback((value: number) => {
    setPerPageState(Math.max(1, value));
    setCurrentPageState(1);
  }, []);

  const goToPreviousPage = useCallback(() => {
    setCurrentPageState((page) => Math.max(1, page - 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setCurrentPageState((page) => Math.min(totalPages, page + 1));
  }, [totalPages]);

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, totalItems);

  const paginatedItems = useMemo(
    () => items.slice(startIndex, endIndex),
    [items, startIndex, endIndex]
  );

  return {
    currentPage,
    perPage,
    totalPages,
    totalItems,
    paginatedItems,
    startIndex,
    endIndex,
    setCurrentPage,
    setPerPage,
    goToPreviousPage,
    goToNextPage,
  };
};
