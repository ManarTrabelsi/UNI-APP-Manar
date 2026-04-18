import React from 'react';

const Card = ({ title, subtitle, children, action, className = '' }) => (
  <div className={`card ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 bg-blue-600 rounded-full" />
          <div>
            {title && <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-none">{title}</h3>}
            {subtitle && <p className="text-[11px] text-slate-500 mt-1 font-medium">{subtitle}</p>}
          </div>
        </div>
        {action && <div>{action}</div>}
      </div>
    )}
    <div>{children}</div>
  </div>
);

export default Card;