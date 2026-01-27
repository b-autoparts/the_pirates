'use client';

import { Chip as ChipType, CHIP_COLOR_STYLES } from '@/types';

interface ChipProps {
  chip: ChipType;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Chip({ chip, onClick, disabled, selected, size = 'md' }: ChipProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
  };

  const colorClass = CHIP_COLOR_STYLES[chip.color];

  return (
    <button
      onClick={onClick}
      disabled={disabled || chip.locked}
      className={`
        ${sizeClasses[size]}
        ${colorClass}
        rounded-full border-4 font-bold
        flex items-center justify-center
        shadow-lg
        transition-all duration-200
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 cursor-pointer'}
        ${selected ? 'ring-4 ring-blue-400 ring-offset-2' : ''}
        ${chip.locked ? 'opacity-75' : ''}
      `}
    >
      <span className="text-black font-bold">{chip.stars}</span>
    </button>
  );
}

interface ChipStackProps {
  chips: ChipType[];
  onChipClick?: (chip: ChipType) => void;
  clickableColor?: string;
}

export function ChipStack({ chips, onChipClick, clickableColor }: ChipStackProps) {
  const sortedChips = [...chips].sort((a, b) => {
    const colorOrder = { white: 0, yellow: 1, orange: 2, red: 3 };
    return colorOrder[a.color] - colorOrder[b.color];
  });

  return (
    <div className="flex gap-1">
      {sortedChips.map((chip) => {
        const isClickable = onChipClick && (!clickableColor || chip.color === clickableColor);
        return (
          <Chip
            key={chip.id}
            chip={chip}
            onClick={isClickable ? () => onChipClick(chip) : undefined}
            disabled={onChipClick && !isClickable}
            size="sm"
          />
        );
      })}
    </div>
  );
}
