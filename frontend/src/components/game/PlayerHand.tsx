'use client';

import { Card as CardType, Chip as ChipType } from '@/types';
import { Card } from '@/components/ui/Card';
import { ChipStack } from '@/components/ui/Chip';

interface PlayerHandProps {
  cards: CardType[];
  chips: ChipType[];
  playerName: string;
  isCurrentPlayer?: boolean;
}

export function PlayerHand({ cards, chips, playerName, isCurrentPlayer }: PlayerHandProps) {
  return (
    <div className={`p-2 sm:p-4 rounded-lg ${isCurrentPlayer ? 'bg-green-900/50 border-2 border-green-500' : 'bg-gray-800/50'}`}>
      <div className="text-white font-semibold mb-1 sm:mb-2 text-center text-xs sm:text-base">
        {playerName} {isCurrentPlayer && '(You)'}
      </div>

      <div className="flex gap-1 sm:gap-2 justify-center mb-1.5 sm:mb-3">
        {cards.map((card) => (
          <Card key={card.id} card={card} size="md" className="sm:hidden" />
        ))}
        {cards.map((card) => (
          <Card key={`lg-${card.id}`} card={card} size="lg" className="hidden sm:flex" />
        ))}
      </div>

      <div className="flex justify-center">
        <ChipStack chips={chips} />
      </div>
    </div>
  );
}
