import React from 'react';

const Card = ({ title, subtitle, children, action, className = '' }) => (
  <div className={`card ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between mb-4">
        <div>
          {title    && <h3 className="text-base font-semibold text-secondary-900">{title}</h3>}
          {subtitle && <p className="text-sm text-secondary-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
    )}
    {children}
  </div>
);

export default Card;