import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({
  icon: Icon = FiInbox,
  title       = 'Aucun résultat',
  description = '',
  action,
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    {/* Square icon frame — consistent with no-radius system */}
    <div
      className="w-14 h-14 flex items-center justify-center mb-5"
      style={{ background: '#F0EDE8', border: '1px solid #EDE9E4' }}
    >
      <Icon className="w-6 h-6 text-issatso-muted" />
    </div>
    <h3 className="text-sm font-semibold uppercase tracking-wider text-issatso-navy mb-2">
      {title}
    </h3>
    {description && (
      <p className="text-xs text-issatso-muted max-w-xs leading-relaxed">
        {description}
      </p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;