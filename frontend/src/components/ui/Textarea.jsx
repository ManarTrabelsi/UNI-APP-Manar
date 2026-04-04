import React from 'react';

const Textarea = React.forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="space-y-2">
    {label && (
      <label className="label">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <textarea
      ref={ref}
      rows={4}
      className={`input-field resize-none ${error ? 'input-error' : ''} ${className}`}
      style={{ paddingTop: '10px', paddingBottom: '10px' }}
      {...props}
    />
    {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
  </div>
));

Textarea.displayName = 'Textarea';
export default Textarea;