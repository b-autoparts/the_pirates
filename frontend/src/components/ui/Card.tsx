'use client';

import { Card as CardType, VALUE_NAMES, SUIT_SYMBOLS } from '@/types';

interface CardProps {
  card?: CardType;
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Card({ card, faceDown = false, size = 'md', className = '' }: CardProps) {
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

  if (faceDown || !card) {
    return (
      <div className={`${sizeClasses[size]} rounded-lg bg-gradient-to-br from-blue-800 to-blue-900 border-2 border-blue-700 shadow-lg flex items-center justify-center overflow-hidden ${className}`}>
        <div className="w-3/4 h-3/4 rounded border-2 border-blue-600 bg-blue-700/50" />
      </div>
    );
  }

  return (
    <div className={`${sizeClasses[size]} rounded-lg bg-white border-2 border-gray-300 shadow-lg flex flex-col items-center justify-between p-1 overflow-hidden ${className}`}>
      <div className={`self-start font-bold leading-none ${textSizeClasses[size]} ${isRed ? 'text-red-600' : 'text-gray-800'}`}>
        {VALUE_NAMES[card.value]}
      </div>
      <div className={`${suitSizeClasses[size]} leading-none ${isRed ? 'text-red-600' : 'text-gray-800'}`}>
        {SUIT_SYMBOLS[card.suit]}
      </div>
      <div className={`self-end font-bold leading-none rotate-180 ${textSizeClasses[size]} ${isRed ? 'text-red-600' : 'text-gray-800'}`}>
        {VALUE_NAMES[card.value]}
      </div>
    </div>
  );
}
