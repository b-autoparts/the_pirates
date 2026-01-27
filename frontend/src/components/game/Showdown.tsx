'use client';

import { ShowdownResult, Card as CardType } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface ShowdownProps {
  results: ShowdownResult[];
  showdownOrder: string[];
  currentRevealIndex: number;
  myPlayerId: string;
  communityCards: CardType[];
  onReveal: () => void;
  revealedPocketCards: Map<string, CardType[]>;
}

export function Showdown({
  results,
  showdownOrder,
  currentRevealIndex,
  myPlayerId,
  communityCards,
  onReveal,
  revealedPocketCards,
}: ShowdownProps) {
  const isMyTurn = showdownOrder[currentRevealIndex] === myPlayerId;
  const hasRevealed = results.some(r => r.playerId === myPlayerId);

  return (
    <div className="bg-gray-900/90 rounded-lg p-4 max-w-2xl mx-auto flex flex-col" style={{ maxHeight: 'calc(100vh - 250px)' }}>
      <h2 className="text-xl font-bold text-white text-center mb-2">SHOWDOWN</h2>

      <div className="mb-3">
        <div className="flex gap-1 justify-center">
          {communityCards.map((card) => (
            <Card key={card.id} card={card} size="sm" />
          ))}
        </div>
      </div>

      {/* Scrollable results area */}
      <div className="space-y-2 overflow-y-auto flex-1 min-h-0 mb-3">
        {results.map((result, index) => {
          const pocketCards = revealedPocketCards.get(result.playerId);
          return (
            <div
              key={result.playerId}
              className={`p-2 rounded-lg border-2 ${
                result.isCorrect
                  ? 'bg-green-900/30 border-green-600'
                  : 'bg-red-900/30 border-red-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="bg-red-600 text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {result.chipStars}
                  </span>
                  {pocketCards && (
                    <div className="flex gap-0.5">
                      {pocketCards.map((card) => (
                        <Card key={card.id} card={card} size="sm" />
                      ))}
                    </div>
                  )}
                  <div className="text-sm min-w-0">
                    <span className="text-white font-semibold">{result.playerName}</span>
                    <span className="text-gray-400 ml-1">-</span>
                    <span className="text-gray-300 ml-1">{result.hand.rankName}</span>
                  </div>
                </div>
                <span className={`text-sm whitespace-nowrap ${result.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {result.isCorrect ? '✓' : '✗'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status bar */}
      {currentRevealIndex < showdownOrder.length && !isMyTurn && (
        <div className="p-2 rounded-lg bg-gray-800/50 flex-shrink-0 text-center">
          <p className="text-gray-400 text-sm">Waiting for next player...</p>
        </div>
      )}

      {results.length === showdownOrder.length && (
        <div className={`text-center p-3 rounded-lg flex-shrink-0 ${
          results.every(r => r.isCorrect)
            ? 'bg-green-600'
            : 'bg-red-600'
        }`}>
          <p className="text-white font-bold">
            {results.every(r => r.isCorrect)
              ? 'HEIST SUCCESSFUL!'
              : 'ALARM TRIGGERED!'
            }
          </p>
        </div>
      )}

      {/* Fixed center reveal button - always on top */}
      {isMyTurn && currentRevealIndex < showdownOrder.length && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[100]">
          <div className="bg-gray-900 border-4 border-yellow-400 rounded-xl p-6 shadow-2xl text-center">
            <p className="text-white text-lg mb-4">Your turn to reveal!</p>
            <Button onClick={onReveal} variant="primary" size="lg">
              Reveal Hand
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
