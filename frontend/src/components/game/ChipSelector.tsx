'use client';

import { Chip as ChipType, ChipColor, CHIP_COLOR_STYLES } from '@/types';
import { Chip } from '@/components/ui/Chip';

interface ChipSelectorProps {
  availableChips: ChipType[];
  currentColor: ChipColor;
  myChip?: ChipType;
  onTakeChip: (chipId: string) => void;
  onReturnChip: (chipId: string) => void;
  disabled?: boolean;
}

export function ChipSelector({
  availableChips,
  currentColor,
  myChip,
  onTakeChip,
  onReturnChip,
  disabled,
}: ChipSelectorProps) {
  const currentChips = availableChips
    .filter(c => c.color === currentColor)
    .sort((a, b) => a.stars - b.stars);

  const colorNames: Record<ChipColor, string> = {
    white: 'White',
    yellow: 'Yellow',
    orange: 'Orange',
    red: 'Red',
  };

  return (
    <div className="bg-gray-800/80 rounded-lg p-4">
      <h3 className="text-white font-semibold mb-3 text-center">
        Select {colorNames[currentColor]} Chip
      </h3>

      <div className="flex gap-3 justify-center flex-wrap">
        {currentChips.map((chip) => (
          <Chip
            key={chip.id}
            chip={chip}
            onClick={() => onTakeChip(chip.id)}
            disabled={disabled || !!myChip}
            size="lg"
          />
        ))}
        {!myChip && currentChips.length === 0 && (
          <p className="text-gray-400 text-center">All chips taken</p>
        )}
      </div>
    </div>
  );
}
