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

// Face card indicator
function isFaceCard(value: number): boolean {
  return value >= 11; // J, Q, K, A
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
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  const cornerSuitClasses = {
    sm: 'text-[8px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  };

  const isRed = card?.suit === 'hearts' || card?.suit === 'diamonds';
  const colorClass = isRed ? 'text-red-600' : 'text-gray-900';

  const highlightClasses = highlighted
    ? 'ring-2 ring-yellow-400 shadow-glow-gold'
    : '';

  const animationClasses = animate ? 'animate-deal-card' : '';

  if (faceDown || !card) {
    return (
      <div
        className={`
          ${sizeClasses[size]}
          rounded-lg bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900
          border-2 border-blue-600 shadow-card
          flex items-center justify-center overflow-hidden
          transition-transform duration-200 hover:scale-105
          ${highlightClasses}
          ${animationClasses}
          ${className}
        `}
      >
        {/* Enhanced card back with diamond pattern */}
        <div className="w-[85%] h-[85%] rounded-sm border border-blue-500/50 bg-gradient-to-br from-blue-600/30 to-blue-800/30 relative overflow-hidden">
          {/* Diamond grid pattern */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: `
                linear-gradient(45deg, transparent 45%, rgba(96,165,250,0.3) 45%, rgba(96,165,250,0.3) 55%, transparent 55%),
                linear-gradient(-45deg, transparent 45%, rgba(96,165,250,0.3) 45%, rgba(96,165,250,0.3) 55%, transparent 55%)
              `,
              backgroundSize: '8px 8px',
            }}
          />
          {/* Center emblem */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-400/40 to-yellow-600/40 border border-yellow-500/30 flex items-center justify-center">
              <span className="text-yellow-400/60 text-xs font-bold">P</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const showFaceDesign = isFaceCard(card.value);

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-lg bg-gradient-to-br from-white via-gray-50 to-gray-100
        border border-gray-300 shadow-card
        flex flex-col relative overflow-hidden
        transition-transform duration-200 hover:scale-105
        ${highlightClasses}
        ${animationClasses}
        ${className}
      `}
    >
      {/* Top-left corner */}
      <div className={`absolute top-0.5 left-0.5 flex flex-col items-center leading-tight ${colorClass}`}>
        <span className={`font-bold ${textSizeClasses[size]}`}>
          {VALUE_NAMES[card.value]}
        </span>
        <span className={cornerSuitClasses[size]}>
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>

      {/* Center suit - larger and styled */}
      <div className="flex-1 flex items-center justify-center">
        {showFaceDesign ? (
          // Face card design
          <div className={`${suitSizeClasses[size]} ${colorClass} relative`}>
            <span className="drop-shadow-md">{SUIT_SYMBOLS[card.suit]}</span>
            {/* Decorative corner flourish for face cards */}
            <div className={`absolute -top-1 -right-1 ${cornerSuitClasses[size]} opacity-40`}>
              {SUIT_SYMBOLS[card.suit]}
            </div>
          </div>
        ) : (
          // Number card - just the suit
          <span className={`${suitSizeClasses[size]} ${colorClass} drop-shadow-sm`}>
            {SUIT_SYMBOLS[card.suit]}
          </span>
        )}
      </div>

      {/* Bottom-right corner (rotated) */}
      <div className={`absolute bottom-0.5 right-0.5 flex flex-col items-center leading-tight rotate-180 ${colorClass}`}>
        <span className={`font-bold ${textSizeClasses[size]}`}>
          {VALUE_NAMES[card.value]}
        </span>
        <span className={cornerSuitClasses[size]}>
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>

      {/* Subtle inner shadow for depth */}
      <div className="absolute inset-0 rounded-lg shadow-inner pointer-events-none" />
    </div>
  );
}
