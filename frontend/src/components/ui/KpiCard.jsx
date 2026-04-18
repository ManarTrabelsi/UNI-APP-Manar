import React from 'react';

const palette = {
  blue:   { icon: 'text-blue-600', bg: 'bg-blue-50' },
  green:  { icon: 'text-emerald-600', bg: 'bg-emerald-50' },
  yellow: { icon: 'text-amber-600', bg: 'bg-amber-50' },
  red:    { icon: 'text-red-600', bg: 'bg-red-50' },
  purple: { icon: 'text-indigo-600', bg: 'bg-indigo-50' },
};

const KpiCard = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => {
  const p = palette[color] || palette.blue;
  return (
    <div className="card relative overflow-hidden group hover:border-blue-200 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">{title}</p>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{value ?? '—'}</p>
          {subtitle && <p className="text-[10px] text-slate-500 mt-2 font-medium">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${p.bg} ${p.icon} transition-transform group-hover:scale-110`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
};

export default KpiCard;