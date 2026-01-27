'use client';

import { Card as CardType } from '@/types';
import { Card } from '@/components/ui/Card';

interface CommunityCardsProps {
  cards: CardType[];
  maxCards?: number;
}

export function CommunityCards({ cards, maxCards = 5 }: CommunityCardsProps) {
  const placeholders = Array(maxCards - cards.length).fill(null);

  return (
    <div className="flex gap-2 justify-center">
      {cards.map((card) => (
        <Card key={card.id} card={card} size="lg" />
      ))}
      {placeholders.map((_, i) => (
        <div
          key={`placeholder-${i}`}
          className="w-20 h-28 rounded-lg border-2 border-dashed border-gray-600 bg-gray-800/50"
        />
      ))}
    </div>
  );
}
