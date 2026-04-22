import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, totalPages, total, limit, onPrev, onNext, onPage }) => {
  if (totalPages <= 1) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) pages.push(i);
    else if (pages[pages.length - 1] !== '…') pages.push('…');
  }

  return (
    <div className="flex items-center justify-between py-6 border-t border-slate-50 mt-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <span className="text-slate-900">{from}–{to}</span> sur <span className="text-slate-900">{total}</span>
      </p>
      
      <div className="flex items-center gap-2">
        <button 
          onClick={onPrev} 
          disabled={page === 1}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <FiChevronLeft size={16} />
        </button>

        {pages.map((p, i) => p === '…' ? (
          <span key={`e-${i}`} className="px-2 text-slate-400">...</span>
        ) : (
          <button 
            key={p} 
            onClick={() => onPage(p)}
            className={`
              w-9 h-9 flex items-center justify-center text-xs font-bold rounded-lg transition-all
              ${p === page 
                ? 'bg-[#1B2D42] text-white shadow-lg shadow-blue-900/20' 
                : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600'}
            `}
          >
            {p}
          </button>
        ))}

        <button 
          onClick={onNext} 
          disabled={page === totalPages}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <FiChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;