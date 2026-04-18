import React from 'react';

const Input = React.forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="w-full space-y-1.5">
    {label && (
      <label className="label flex items-center">
        {label}
        {required && <span className="text-red-500 ml-1 text-xs">*</span>}
      </label>
    )}
    <div className="relative">
      <input
        ref={ref}
        className={`
          input-field
          ${error 
            ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10' 
            : 'focus:ring-blue-500/10'} 
          ${className}
        `}
        {...props}
      />
    </div>
    {error && (
      <p className="text-[10px] text-red-500 font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">
        {error}
      </p>
    )}
  </div>
));

Input.displayName = 'Input';
export default Input;