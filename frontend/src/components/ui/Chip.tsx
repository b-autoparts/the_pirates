'use client';

import { Chip as ChipType } from '@/types';

// Chip styling per color with gradients and accent colors
const CHIP_STYLES: Record<ChipType['color'], {
  gradient: string;
  border: string;
  accent: string;
  innerRing: string;
  textColor: string;
}> = {
  white: {
    gradient: 'bg-gradient-to-b from-gray-100 via-white to-gray-200',
    border: 'border-gray-400',
    accent: 'bg-blue-500',
    innerRing: 'border-gray-300',
    textColor: 'text-gray-800',
  },
  yellow: {
    gradient: 'bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500',
    border: 'border-yellow-600',
    accent: 'bg-green-600',
    innerRing: 'border-yellow-300/60',
    textColor: 'text-yellow-900',
  },
  orange: {
    gradient: 'bg-gradient-to-b from-orange-400 via-orange-500 to-orange-600',
    border: 'border-orange-700',
    accent: 'bg-blue-600',
    innerRing: 'border-orange-300/60',
    textColor: 'text-orange-900',
  },
  red: {
    gradient: 'bg-gradient-to-b from-red-400 via-red-500 to-red-600',
    border: 'border-red-700',
    accent: 'bg-white',
    innerRing: 'border-red-300/60',
    textColor: 'text-white',
  },
};

interface ChipProps {
  chip: ChipType;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  landing?: boolean;
  chipRef?: React.RefCallback<HTMLButtonElement>;
}

export function Chip({
  chip,
  onClick,
  disabled,
  selected,
  size = 'md',
  animate = false,
  landing = false,
  chipRef,
}: ChipProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
  };

  const innerRingSizes = {
    sm: 'inset-[3px]',
    md: 'inset-[5px]',
    lg: 'inset-[7px]',
  };

  const edgeNotchCount = { sm: 8, md: 12, lg: 16 };

  const style = CHIP_STYLES[chip.color];

  return (
    <button
      ref={chipRef}
      onClick={onClick}
      disabled={disabled || chip.locked}
      className={`
        ${sizeClasses[size]}
        ${style.gradient}
        ${style.border}
        rounded-full border-4 font-bold
        flex items-center justify-center
        shadow-chip relative overflow-hidden
        transition-all duration-200
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 cursor-pointer active:scale-95'}
        ${selected ? 'ring-4 ring-blue-400 ring-offset-2 ring-offset-gray-900' : ''}
        ${chip.locked ? 'opacity-75' : ''}
        ${animate ? 'animate-chip-bounce' : ''}
        ${landing ? 'animate-chip-land' : ''}
      `}
    >
      {/* Edge notches - casino chip style */}
      <div className="absolute inset-0 rounded-full">
        {Array.from({ length: edgeNotchCount[size] }).map((_, i) => (
          <div
            key={i}
            className={`absolute w-1 h-[3px] ${style.accent} rounded-full`}
            style={{
              top: '50%',
              left: '50%',
              transformOrigin: '0 0',
              transform: `rotate(${(i * 360) / edgeNotchCount[size]}deg) translate(-50%, -50%) translateX(${size === 'sm' ? 13 : size === 'md' ? 21 : 29}px)`,
            }}
          />
        ))}
      </div>

      {/* Inner ring for depth */}
      <div className={`absolute ${innerRingSizes[size]} rounded-full border-2 ${style.innerRing}`} />

      {/* Center denomination circle */}
      <div className={`
        relative z-10 rounded-full
        ${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'}
        bg-white/20 border border-white/30
        flex items-center justify-center
        shadow-inner
      `}>
        <span className={`${textSizeClasses[size]} ${style.textColor} font-bold drop-shadow-sm`}>
          {chip.stars}
        </span>
      </div>

      {/* Highlight reflection */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 via-transparent to-transparent pointer-events-none" />
    </button>
  );
}

export interface ChipGrabInfo {
  chip: ChipType;
  sourceRect: DOMRect;
}

interface ChipStackProps {
  chips: ChipType[];
  onChipClick?: (chip: ChipType, grabInfo?: ChipGrabInfo) => void;
  clickableColor?: string;
  animate?: boolean;
}

export function ChipStack({
  chips,
  onChipClick,
  clickableColor,
  animate = false,
}: ChipStackProps) {
  const chipRefs = new Map<string, HTMLButtonElement>();

  const sortedChips = [...chips].sort((a, b) => {
    const colorOrder = { white: 0, yellow: 1, orange: 2, red: 3 };
    return colorOrder[a.color] - colorOrder[b.color];
  });

  const handleChipClick = (chip: ChipType) => {
    if (!onChipClick) return;
    const el = chipRefs.get(chip.id);
    if (el) {
      const rect = el.getBoundingClientRect();
      onChipClick(chip, { chip, sourceRect: rect });
    } else {
      onChipClick(chip);
    }
  };

  return (
    <div className="flex gap-1">
      {sortedChips.map((chip, index) => {
        const isClickable =
          onChipClick && (!clickableColor || chip.color === clickableColor);
        return (
          <Chip
            key={chip.id}
            chip={chip}
            onClick={isClickable ? () => handleChipClick(chip) : undefined}
            disabled={onChipClick && !isClickable}
            size="sm"
            animate={animate && index === sortedChips.length - 1}
            chipRef={(el) => {
              if (el) chipRefs.set(chip.id, el);
              else chipRefs.delete(chip.id);
            }}
          />
        );
      })}
    </div>
  );
}
