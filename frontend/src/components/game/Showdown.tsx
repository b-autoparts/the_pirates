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

function ResultIcon({ isCorrect, size = 'md' }: { isCorrect: boolean; size?: 'sm' | 'md' }) {
  const sizeClasses = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  if (isCorrect) {
    return (
      <div className={`${sizeClasses} rounded-full bg-green-500 flex items-center justify-center shadow-glow-green`}>
        <svg className={`${iconSize} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }
  return (
    <div className={`${sizeClasses} rounded-full bg-red-500 flex items-center justify-center shadow-glow-red`}>
      <svg className={`${iconSize} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </div>
  );
}

// Compact card for horizontal layout
function RevealedHandCard({
  result,
  pocketCards,
  index,
}: {
  result: ShowdownResult;
  pocketCards?: CardType[];
  index: number;
}) {
  return (
    <div
      className={`
        flex-shrink-0 w-32 sm:w-40 rounded-xl p-2 sm:p-3 border-2 animate-slide-up
        ${result.isCorrect
          ? 'bg-gradient-to-b from-green-900/50 to-green-950/50 border-green-500'
          : 'bg-gradient-to-b from-red-900/50 to-red-950/50 border-red-500'
        }
      `}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Player name and result icon */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {/* Chip value badge */}
          <div className={`
            w-7 h-7 rounded-full font-bold text-sm
            flex items-center justify-center border-2
            ${result.isCorrect
              ? 'bg-gradient-to-b from-red-400 to-red-600 border-red-700 text-white'
              : 'bg-gradient-to-b from-gray-400 to-gray-600 border-gray-700 text-white'
            }
            shadow-chip
          `}>
            {result.chipStars}
          </div>
          <span className="text-white font-bold text-sm truncate max-w-[70px]">
            {result.playerName}
          </span>
        </div>
        <ResultIcon isCorrect={result.isCorrect} size="sm" />
      </div>

      {/* Pocket cards */}
      {pocketCards && (
        <div className="flex gap-1 justify-center mb-2">
          {pocketCards.map((card) => (
            <Card
              key={card.id}
              card={card}
              size="sm"
              highlighted={result.isCorrect}
              animate
            />
          ))}
        </div>
      )}

      {/* Hand strength */}
      <div className="text-center">
        <div className="text-white font-bold text-xs">{result.hand.rankName}</div>
        <div className={`text-xs ${result.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
          {result.isCorrect ? 'Valid claim' : 'Invalid claim'}
        </div>
      </div>
    </div>
  );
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
  const allRevealed = results.length === showdownOrder.length;

  return (
    <div className="max-w-5xl mx-auto px-2 sm:px-4">
      {/* Header */}
      <div className="text-center mb-3 sm:mb-4">
        <h2 className="text-xl sm:text-3xl font-display font-bold text-white mb-1">SHOWDOWN</h2>
        <p className="text-gray-400 text-xs sm:text-sm">
          Players reveal hands in chip order (lowest to highest)
        </p>
      </div>

      {/* Community Cards */}
      <div className="glass-effect rounded-xl p-3 mb-4">
        <h3 className="text-gray-400 text-xs mb-2 text-center uppercase tracking-wider">
          Community Cards
        </h3>
        <div className="flex gap-2 justify-center">
          {communityCards.map((card) => (
            <Card
              key={card.id}
              card={card}
              size="sm"
              animate
            />
          ))}
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
          <span>Progress</span>
          <span>{results.length} / {showdownOrder.length} revealed</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              results.some(r => !r.isCorrect) ? 'bg-red-500' : allRevealed ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${(results.length / showdownOrder.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Results - Horizontal layout */}
      <div className="mb-4">
        {results.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-2 justify-center flex-wrap">
            {results.map((result, index) => {
              const pocketCards = revealedPocketCards.get(result.playerId);
              return (
                <RevealedHandCard
                  key={result.playerId}
                  result={result}
                  pocketCards={pocketCards}
                  index={index}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4">
            No hands revealed yet
          </div>
        )}
      </div>

      {/* Waiting indicator */}
      {!allRevealed && !isMyTurn && (
        <div className="glass-effect rounded-xl p-3 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span className="text-gray-300 text-sm">Waiting for next player to reveal...</span>
          </div>
        </div>
      )}

      {/* Your turn reveal modal */}
      {isMyTurn && !allRevealed && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] animate-fade-in">
          <div className="glass-effect border-2 border-yellow-400 rounded-2xl p-6 shadow-2xl text-center max-w-sm mx-4">
            <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-bold text-white mb-2">
              Your Turn!
            </h3>
            <p className="text-gray-300 text-sm mb-4">
              Reveal your hand to continue the showdown.
              {results.length > 0 && (
                <span className="block text-yellow-400 mt-1">
                  Previous hand: {results[results.length - 1].hand.rankName}
                </span>
              )}
            </p>
            <Button
              onClick={onReveal}
              variant="primary"
              size="lg"
              fullWidth
              className="animate-pulse-glow"
            >
              Reveal Hand
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
