import React from 'react';

const Select = React.forwardRef(({ label, error, options = [], required, className = '', ...props }, ref) => (
  <div className="space-y-1">
    {label && (
      <label className="label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <select ref={ref} className={`input-field ${error ? 'input-error' : ''} ${className}`} {...props}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
  </div>
));

Select.displayName = 'Select';
export default Select;