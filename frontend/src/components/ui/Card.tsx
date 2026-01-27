'use client';

import { Card as CardType, VALUE_NAMES, SUIT_SYMBOLS } from '@/types';

interface CardProps {
  card?: CardType;
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animate?: boolean;
  highlighted?: boolean;
}

export function Card({
  card,
  faceDown = false,
  size = 'md',
  className = '',
  animate = false,
  highlighted = false,
}: CardProps) {
  const sizeClasses = {
    sm: 'w-10 h-14',
    md: 'w-14 h-20',
    lg: 'w-20 h-28',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const suitSizeClasses = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isRed = card?.suit === 'hearts' || card?.suit === 'diamonds';

  const highlightClasses = highlighted
    ? 'ring-2 ring-yellow-400 shadow-glow-gold'
    : '';

  const animationClasses = animate ? 'animate-deal-card' : '';

  if (faceDown || !card) {
    return (
      <div
        className={`
          ${sizeClasses[size]}
          rounded-lg bg-gradient-to-br from-blue-800 to-blue-900
          border-2 border-blue-700 shadow-card
          flex items-center justify-center overflow-hidden
          transition-transform duration-200 hover:scale-105
          ${highlightClasses}
          ${animationClasses}
          ${className}
        `}
      >
        {/* Enhanced card back pattern */}
        <div className="w-3/4 h-3/4 rounded border-2 border-blue-600 bg-blue-700/50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-1 left-1 w-2 h-2 bg-blue-400 rounded-full" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-blue-400 rounded-full" />
            <div className="absolute bottom-1 left-1 w-2 h-2 bg-blue-400 rounded-full" />
            <div className="absolute bottom-1 right-1 w-2 h-2 bg-blue-400 rounded-full" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-400 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-lg bg-white border-2 border-gray-300 shadow-card
        flex flex-col items-center justify-between p-1 overflow-hidden
        transition-transform duration-200 hover:scale-105
        ${highlightClasses}
        ${animationClasses}
        ${className}
      `}
    >
      <div
        className={`
          self-start font-bold leading-none
          ${textSizeClasses[size]}
          ${isRed ? 'text-red-600' : 'text-gray-800'}
        `}
      >
        {VALUE_NAMES[card.value]}
      </div>
      <div
        className={`
          ${suitSizeClasses[size]} leading-none
          ${isRed ? 'text-red-600 drop-shadow-sm' : 'text-gray-800 drop-shadow-sm'}
        `}
      >
        {SUIT_SYMBOLS[card.suit]}
      </div>
      <div
        className={`
          self-end font-bold leading-none rotate-180
          ${textSizeClasses[size]}
          ${isRed ? 'text-red-600' : 'text-gray-800'}
        `}
      >
        {VALUE_NAMES[card.value]}
      </div>
    </div>
  );
}
