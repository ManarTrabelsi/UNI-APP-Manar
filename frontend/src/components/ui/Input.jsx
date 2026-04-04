import React from 'react';

const Input = React.forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="space-y-2">
    {label && (
      <label className="label">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <input
      ref={ref}
      className={`input-field ${error ? 'input-error' : ''} ${className}`}
      {...props}
    />
    {error && (
      <p className="text-[10px] text-red-500 mt-1">{error}</p>
    )}
  </div>
));

Input.displayName = 'Input';
export default Input;