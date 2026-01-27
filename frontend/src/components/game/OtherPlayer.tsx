'use client';

import { PublicPlayer, Card as CardType, Chip as ChipType, ChipColor } from '@/types';
import { Card } from '@/components/ui/Card';
import { ChipStack, ChipGrabInfo } from '@/components/ui/Chip';

interface OtherPlayerProps {
  player: PublicPlayer;
  revealedCards?: CardType[];
  onChipClick?: (chip: ChipType, grabInfo?: ChipGrabInfo) => void;
  clickableChipColor?: ChipColor;
}

export function OtherPlayer({ player, revealedCards, onChipClick, clickableChipColor }: OtherPlayerProps) {
  return (
    <div className={`p-3 rounded-lg bg-gray-800/70 min-w-[120px] ${!player.isConnected ? 'opacity-50' : ''}`}>
      <div className="flex items-center gap-1 mb-2">
        {player.isHost && <span className="text-yellow-400">&#9733;</span>}
        <span className="text-white font-medium text-sm truncate">{player.name}</span>
        {!player.isConnected && <span className="text-red-400 text-xs">(DC)</span>}
      </div>

      <div className="flex gap-1 justify-center mb-2">
        {revealedCards ? (
          revealedCards.map((card) => (
            <Card key={card.id} card={card} size="sm" />
          ))
        ) : (
          Array(player.cardCount).fill(null).map((_, i) => (
            <Card key={i} faceDown size="sm" />
          ))
        )}
      </div>

      {player.revealedHand && (
        <div className="text-center text-xs text-green-400 mb-1">
          {player.revealedHand.description}
        </div>
      )}

      <div className="flex justify-center">
        <ChipStack
          chips={player.chips}
          onChipClick={onChipClick}
          clickableColor={clickableChipColor}
        />
      </div>
    </div>
  );
}
