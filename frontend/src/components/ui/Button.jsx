import React from 'react';
import { FiLoader } from 'react-icons/fi';

const variants = { primary: 'btn-primary', secondary: 'btn-secondary', danger: 'btn-danger' };
const sizes    = { sm: 'px-3 py-1.5 text-xs', md: '', lg: 'px-6 py-3 text-base' };

const Button = ({ children, variant = 'primary', size = 'md', loading = false, icon: Icon, className = '', ...props }) => (
  <button className={`${variants[variant]} ${sizes[size]} ${className}`} disabled={loading || props.disabled} {...props}>
    {loading ? <FiLoader className="animate-spin w-4 h-4" /> : Icon && <Icon className="w-4 h-4" />}
    {children}
  </button>
);

export default Button;