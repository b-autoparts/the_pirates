'use client';

import { useRef, useCallback } from 'react';
import { Chip as ChipType, ChipColor } from '@/types';
import { Chip } from '@/components/ui/Chip';

export interface ChipGrabEvent {
  chipId: string;
  chip: ChipType;
  sourceRect: DOMRect;
}

interface ChipSelectorProps {
  availableChips: ChipType[];
  currentColor: ChipColor;
  myChip?: ChipType;
  onTakeChip: (chipId: string, grabEvent?: ChipGrabEvent) => void;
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
  const chipRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const currentChips = availableChips
    .filter(c => c.color === currentColor)
    .sort((a, b) => a.stars - b.stars);

  const colorNames: Record<ChipColor, string> = {
    white: 'White',
    yellow: 'Yellow',
    orange: 'Orange',
    red: 'Red',
  };

  const handleChipClick = useCallback((chip: ChipType) => {
    const element = chipRefs.current.get(chip.id);
    if (element) {
      const rect = element.getBoundingClientRect();
      onTakeChip(chip.id, { chipId: chip.id, chip, sourceRect: rect });
    } else {
      onTakeChip(chip.id);
    }
  }, [onTakeChip]);

  const setChipRef = useCallback((chipId: string) => (el: HTMLButtonElement | null) => {
    if (el) {
      chipRefs.current.set(chipId, el);
    } else {
      chipRefs.current.delete(chipId);
    }
  }, []);

  return (
    <div className="bg-gray-800/80 rounded-lg p-2 sm:p-4">
      <h3 className="text-white font-semibold mb-2 sm:mb-3 text-center text-sm sm:text-base">
        Select {colorNames[currentColor]} Chip
      </h3>

      <div className="flex gap-2 sm:gap-3 justify-center flex-wrap">
        {currentChips.map((chip) => (
          <Chip
            key={chip.id}
            chip={chip}
            onClick={() => handleChipClick(chip)}
            disabled={disabled || !!myChip}
            size="md"
            chipRef={setChipRef(chip.id)}
          />
        ))}
        {!myChip && currentChips.length === 0 && (
          <p className="text-gray-400 text-center text-sm">All chips taken</p>
        )}
      </div>
    </div>
  );
}
