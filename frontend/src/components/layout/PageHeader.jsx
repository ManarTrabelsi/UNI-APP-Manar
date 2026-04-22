import React from 'react';

const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between mb-10 font-sans">
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {title}
        </h1>
      </div>
      {subtitle && (
        <p className="text-[11px] text-slate-500 font-medium uppercase tracking-[1.5px] ml-3">
          {subtitle}
        </p>
      )}
    </div>
    {action && (
      <div className="animate-in fade-in slide-in-from-right-4 duration-500">
        {action}
      </div>
    )}
  </div>
);

export default PageHeader;