import React from 'react';

const palette = {
  blue:   { bar: '#5B8DB8', bg: '#EBF3FB', text: '#1B2D42' },
  green:  { bar: '#16A34A', bg: '#F0FDF4', text: '#14532D' },
  yellow: { bar: '#D97706', bg: '#FFFBEB', text: '#78350F' },
  red:    { bar: '#DC2626', bg: '#FEF2F2', text: '#7F1D1D' },
  purple: { bar: '#7C3AED', bg: '#F5F3FF', text: '#4C1D95' },
};

const KpiCard = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => {
  const p = palette[color] || palette.blue;

  return (
    <div
      className="bg-white relative overflow-hidden"
      style={{ border: '1px solid #EDE9E4' }}
    >
      {/* Left color bar — the only color accent */}
      <div
        style={{
          position: 'absolute',
          left: 0, top: 0, bottom: 0,
          width: 3,
          background: p.bar,
        }}
      />

      <div className="px-5 py-4 pl-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[1px] text-issatso-muted mb-2">
              {title}
            </p>
            <p
              className="text-3xl font-semibold tracking-tight"
              style={{ color: p.text }}
            >
              {value ?? '—'}
            </p>
            {subtitle && (
              <p className="text-[10px] text-issatso-muted mt-1.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {Icon && (
            <div
              className="flex items-center justify-center w-9 h-9"
              style={{ background: p.bg }}
            >
              <Icon className="w-4 h-4" style={{ color: p.bar }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KpiCard;