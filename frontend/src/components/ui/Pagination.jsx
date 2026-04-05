import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, totalPages, total, limit, onPrev, onNext, onPage }) => {
  if (totalPages <= 1) return null;
  const from = (page - 1) * limit + 1;
  const to   = Math.min(page * limit, total);
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) pages.push(i);
    else if (pages[pages.length - 1] !== '…') pages.push('…');
  }

  return (
    <div className="flex items-center justify-between py-4">
      <p className="text-[10px] uppercase tracking-[1px] text-issatso-muted">{from}–{to} sur {total}</p>
      <div className="flex items-center gap-1">
        <button onClick={onPrev} disabled={page === 1}
          className="w-8 h-8 flex items-center justify-center disabled:opacity-30"
          style={{ border: '1px solid #EDE9E4', background: 'white', color: '#1B2D42', cursor: page === 1 ? 'not-allowed' : 'pointer' }}>
          <FiChevronLeft className="w-3.5 h-3.5" />
        </button>
        {pages.map((p, i) => p === '…' ? (
          <span key={`e-${i}`} className="w-8 h-8 flex items-center justify-center text-[11px] text-issatso-muted">…</span>
        ) : (
          <button key={p} onClick={() => onPage(p)}
            className="w-8 h-8 flex items-center justify-center text-[11px] font-medium transition-colors"
            style={{ border: '1px solid', borderColor: p === page ? '#1B2D42' : '#EDE9E4', background: p === page ? '#1B2D42' : 'white', color: p === page ? '#D6E4F0' : '#1B2D42', cursor: 'pointer' }}>
            {p}
          </button>
        ))}
        <button onClick={onNext} disabled={page === totalPages}
          className="w-8 h-8 flex items-center justify-center disabled:opacity-30"
          style={{ border: '1px solid #EDE9E4', background: 'white', color: '#1B2D42', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}>
          <FiChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;