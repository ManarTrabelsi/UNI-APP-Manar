import React from 'react';

const Card = ({ title, subtitle, children, action, className = '' }) => (
  <div
    className={`bg-white ${className}`}
    style={{ border: '1px solid #EDE9E4' }}
  >
    {(title || action) && (
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid #F0EDE8' }}
      >
        <div className="flex items-center gap-3">
          {/* Small accent mark */}
          <div style={{ width: 2, height: 14, background: '#5B8DB8' }} />
          <div>
            {title && (
              <h3 className="text-xs font-semibold uppercase tracking-[1px] text-issatso-navy">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-[10px] text-issatso-muted mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

export default Card;