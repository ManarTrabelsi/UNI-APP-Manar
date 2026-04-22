import React from 'react';
import { FiLoader } from 'react-icons/fi';

const variants = { 
  primary: 'btn-primary', 
  secondary: 'btn-secondary', 
  danger: 'btn-danger' 
};

const sizes = { 
  sm: 'px-3 py-1.5 text-[11px]', 
  md: 'px-5 py-2.5 text-sm', 
  lg: 'px-7 py-3.5 text-base' 
};

const Button = ({ children, variant = 'primary', size = 'md', loading = false, icon: Icon, className = '', ...props }) => (
  <button 
    className={`
      flex items-center justify-center gap-2 font-bold transition-all duration-200 
      active:scale-95 disabled:opacity-50 disabled:pointer-events-none
      ${variants[variant]} ${sizes[size]} ${className}
    `} 
    disabled={loading || props.disabled} 
    {...props}
  >
    {loading ? (
      <FiLoader className="w-4 h-4 animate-spin" />
    ) : (
      Icon && <Icon className="w-4 h-4" />
    )}
    <span>{children}</span>
  </button>
);

export default Button;