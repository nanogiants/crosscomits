import { useState, useMemo } from 'react';

export const usePagination = <T,>({ items, pageSize }: { items: T[]; pageSize: number }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const visibleItems = useMemo(() => {
    const minIndex = (currentPage - 1) * pageSize;
    const maxIndex = minIndex + pageSize;
    return items.slice(minIndex, maxIndex);
  }, [currentPage, items, pageSize]);

  const pagesCount = useMemo(() => {
    return Math.max(Math.floor(items.length / pageSize), 1);
  }, [items.length, pageSize]);

  return {
    visibleItems,
    currentPage,
    setCurrentPage,
    pagesCount,
  };
};
