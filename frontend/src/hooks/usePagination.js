import { useState } from 'react';

const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page,  setPage]  = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const nextPage     = () => setPage((p) => p + 1);
  const prevPage     = () => setPage((p) => Math.max(1, p - 1));
  const goToPage     = (p) => setPage(p);
  const resetPage    = () => setPage(1);

  return { page, limit, setLimit, nextPage, prevPage, goToPage, resetPage };
};

export default usePagination;