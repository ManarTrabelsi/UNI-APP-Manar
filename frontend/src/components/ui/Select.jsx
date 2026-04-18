import React from 'react';
import { FiChevronDown } from 'react-icons/fi';

const Select = React.forwardRef(({ label, error, options = [], required, className = '', ...props }, ref) => (
  <div className="w-full space-y-1.5 font-sans">
    {label && (
      <label className="label flex items-center">
        {label}
        {required && <span className="text-red-500 ml-1 text-[10px]">*</span>}
      </label>
    )}
    
    <div className="relative group">
      <select
        ref={ref}
        className={`
          input-field cursor-pointer appearance-none pr-10
          ${error 
            ? 'border-red-400 bg-red-50/30 focus:border-red-500' 
            : 'bg-slate-50 border-slate-200 hover:border-slate-300 focus:ring-blue-500/10 focus:border-blue-500'} 
          ${className}
        `}
        {...props}
      >
        {/* On peut ajouter une option vide par défaut si nécessaire */}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="py-2 text-slate-900">
            {opt.label}
          </option>
        ))}
      </select>

      {/* La flèche personnalisée qui donne le look "Wow" */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 group-hover:text-slate-600 transition-colors">
        <FiChevronDown size={16} />
      </div>
    </div>

    {error && (
      <p className="text-[10px] text-red-500 font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">
        {error}
      </p>
    )}
  </div>
));

Select.displayName = 'Select';
export default Select;