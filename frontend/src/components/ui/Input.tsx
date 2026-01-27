'use client';

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  className?: string;
  autoFocus?: boolean;
}

export function Input({
  value,
  onChange,
  placeholder,
  maxLength,
  className = '',
  autoFocus,
}: InputProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      autoFocus={autoFocus}
      className={`
        w-full px-4 py-2
        bg-gray-800 border-2 border-gray-600
        rounded-lg text-white placeholder-gray-400
        focus:outline-none focus:border-green-500
        transition-colors duration-200
        ${className}
      `}
    />
  );
}
