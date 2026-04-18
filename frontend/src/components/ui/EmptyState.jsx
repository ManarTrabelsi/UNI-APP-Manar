import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ icon: Icon = FiInbox, title = 'Aucun résultat', description = '', action }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center animate-in fade-in zoom-in-95 duration-700">
    <div className="w-20 h-20 flex items-center justify-center mb-6 rounded-full bg-slate-50 border border-slate-100 shadow-inner">
      <Icon size={32} className="text-slate-300" />
    </div>
    
    <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
    
    {description && (
      <p className="text-sm text-slate-500 max-w-xs leading-relaxed mb-8">
        {description}
      </p>
    )}
    
    {action && (
      <div className="animate-in slide-in-from-bottom-2 duration-500">
        {action}
      </div>
    )}
  </div>
);

export default EmptyState;