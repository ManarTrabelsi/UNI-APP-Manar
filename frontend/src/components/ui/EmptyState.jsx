import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ icon: Icon = FiInbox, title = 'Aucun résultat', description = '', action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mb-4">
      <Icon className="w-8 h-8 text-secondary-400" />
    </div>
    <h3 className="text-base font-medium text-secondary-900 mb-1">{title}</h3>
    {description && <p className="text-sm text-secondary-500 max-w-xs">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;