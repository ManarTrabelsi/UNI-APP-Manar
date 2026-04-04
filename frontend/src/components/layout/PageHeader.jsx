import React from 'react';

const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-8">
    <div>
      {/* Eyebrow line */}
      <div style={{ width: 24, height: 2, background: '#5B8DB8', marginBottom: 10 }} />
      <h1 className="text-xl font-semibold text-issatso-navy tracking-tight">{title}</h1>
      {subtitle && (
        <p className="text-xs text-issatso-muted mt-1.5 uppercase tracking-wider">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export default PageHeader;