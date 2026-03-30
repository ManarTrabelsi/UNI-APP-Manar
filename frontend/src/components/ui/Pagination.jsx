import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, totalPages, total, limit, onPrev, onNext, onPage }) => {
  if (totalPages <= 1) return null;
  const debut = (page - 1) * limit + 1;
  const fin   = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between px-1 py-3 border-t border-secondary-100 mt-4">
      <p className="text-sm text-secondary-500">{debut}–{fin} sur {total}</p>
      <div className="flex items-center gap-1">
        <button onClick={onPrev} disabled={page === 1} className="p-2 rounded-lg hover:bg-secondary-100 disabled:opacity-40 disabled:cursor-not-allowed text-secondary-600 transition-colors">
          <FiChevronLeft className="w-4 h-4" />
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
          return (
            <button key={p} onClick={() => onPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-primary-600 text-white' : 'hover:bg-secondary-100 text-secondary-600'}`}>
              {p}
            </button>
          );
        })}
        <button onClick={onNext} disabled={page === totalPages} className="p-2 rounded-lg hover:bg-secondary-100 disabled:opacity-40 disabled:cursor-not-allowed text-secondary-600 transition-colors">
          <FiChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;