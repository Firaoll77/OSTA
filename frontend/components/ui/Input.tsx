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
    const baseStyles = 'w-full rounded-lg border px-4 py-2.5 text-sm transition-all duration-200 focus:outline-none focus:ring-2';
    
    const statusStyles = error
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
      : 'border-gray-300 focus:border-gray-500 focus:ring-gray-500/20';
    
    const darkModeStyles = 'dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-gray-400 dark:focus:ring-gray-400/20';
    
    const widthStyles = fullWidth ? 'w-full' : '';
    
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    
    return (
      <div className={widthStyles}>
        {label && (
          <label
            htmlFor={inputId}
            className="block mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300"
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
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
