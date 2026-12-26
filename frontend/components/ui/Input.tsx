/**
 * Standardized Input Component
 */

import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'w-full nested-radius border px-4 py-2.5 text-sm transition-all duration-200 focus:outline-none focus:ring-2';
    
    const statusStyles = error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
      : 'border-border focus:border-primary focus:ring-primary/25';
    
    const darkModeStyles = 'bg-card text-foreground placeholder:text-muted-foreground';
    
    const widthStyles = fullWidth ? 'w-full' : '';
    
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    
    return (
      <div className={widthStyles}>
        {label && (
          <label
            htmlFor={inputId}
            className="block mb-1.5 text-sm font-semibold text-foreground"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`${baseStyles} ${statusStyles} ${darkModeStyles} ${className}`}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-xs text-red-400">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-xs text-muted-foreground">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
