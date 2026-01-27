'use client';

import React from 'react';

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  className?: string;
  autoFocus?: boolean;
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
  name?: string;
  id?: string;
}

export function Input({
  value,
  onChange,
  placeholder,
  maxLength,
  className = '',
  autoFocus,
  label,
  error,
  hint,
  icon,
  size = 'md',
  disabled = false,
  type = 'text',
  name,
  id,
}: InputProps) {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-5 py-3 text-lg',
  };

  const inputId = id || name || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-300 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus={autoFocus}
          disabled={disabled}
          className={`
            w-full
            ${sizeClasses[size]}
            ${icon ? 'pl-10' : ''}
            bg-gray-800 border-2
            ${error ? 'border-red-500' : 'border-gray-600'}
            rounded-lg text-white placeholder-gray-400
            focus:outline-none
            ${error ? 'focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'focus:border-green-500 focus:ring-2 focus:ring-green-500/20'}
            transition-all duration-200
            ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-900' : ''}
          `}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      )}
      {hint && !error && (
        <p className="mt-1.5 text-sm text-gray-400">{hint}</p>
      )}
    </div>
  );
}
