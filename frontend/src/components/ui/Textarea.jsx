import React from 'react';

const Textarea = React.forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="space-y-1">
    {label && (
      <label className="label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <textarea
      ref={ref}
      rows={4}
      className={`input-field resize-none ${error ? 'input-error' : ''} ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
  </div>
));

Textarea.displayName = 'Textarea';
export default Textarea;