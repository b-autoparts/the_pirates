'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Chip as ChipType } from '@/types';

const CHIP_GRADIENTS: Record<ChipType['color'], string> = {
  white: 'bg-gradient-to-b from-gray-100 to-gray-300 border-gray-400',
  yellow: 'bg-gradient-to-b from-yellow-300 to-yellow-500 border-yellow-600',
  orange: 'bg-gradient-to-b from-orange-400 to-orange-600 border-orange-700',
  red: 'bg-gradient-to-b from-red-400 to-red-600 border-red-700',
};

export interface FlyingChipData {
  chip: ChipType;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface FlyingChipProps {
  data: FlyingChipData;
  onComplete: () => void;
}

export function FlyingChip({ data, onComplete }: FlyingChipProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 400); // Match animation duration

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!mounted) return null;

  const deltaX = data.endX - data.startX;
  const deltaY = data.endY - data.startY;

  const chipElement = (
    <div
      className="fixed z-[100] pointer-events-none"
      style={{
        left: data.startX,
        top: data.startY,
        // CSS custom properties for the animation
        '--fly-x': `${deltaX}px`,
        '--fly-y': `${deltaY}px`,
      } as React.CSSProperties}
    >
      <div
        className={`
          w-12 h-12
          ${CHIP_GRADIENTS[data.chip.color]}
          rounded-full border-4 font-bold
          flex items-center justify-center
          shadow-chip
          animate-chip-grab
        `}
      >
        <span className="text-black font-bold drop-shadow-sm text-sm">
          {data.chip.stars}
        </span>
      </div>
    </div>
  );

  return createPortal(chipElement, document.body);
}

// Hook to manage flying chip animations
export function useFlyingChip() {
  const [flyingChip, setFlyingChip] = useState<FlyingChipData | null>(null);
  const [landingChipId, setLandingChipId] = useState<string | null>(null);

  const startFlyingChip = (data: FlyingChipData) => {
    setFlyingChip(data);
  };

  const handleFlyingComplete = () => {
    if (flyingChip) {
      setLandingChipId(flyingChip.chip.id);
      setFlyingChip(null);

      // Clear landing state after landing animation
      setTimeout(() => {
        setLandingChipId(null);
      }, 200);
    }
  };

  return {
    flyingChip,
    landingChipId,
    startFlyingChip,
    handleFlyingComplete,
  };
}
