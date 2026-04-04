import React from 'react';
import { FiLoader } from 'react-icons/fi';

const variants = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  danger:    'btn-danger',
};

const sizes = {
  sm: 'px-3 py-2 text-[10px]',
  md: '',
  lg: 'px-6 py-3.5 text-xs',
};

const Button = ({
  children,
  variant   = 'primary',
  size      = 'md',
  loading   = false,
  icon: Icon,
  className = '',
  ...props
}) => (
  <button
    className={`${variants[variant]} ${sizes[size]} ${className}`}
    disabled={loading || props.disabled}
    {...props}
  >
    {loading
      ? <FiLoader className="w-3.5 h-3.5 animate-spin" />
      : Icon && <Icon className="w-3.5 h-3.5" />
    }
    <span>{children}</span>
  </button>
);

export default Button;