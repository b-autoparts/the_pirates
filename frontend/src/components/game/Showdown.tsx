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

function ResultIcon({ isCorrect }: { isCorrect: boolean }) {
  if (isCorrect) {
    return (
      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-glow-green">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-glow-red">
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </div>
  );
}

function HandStrengthBadge({ rank, description }: { rank: string; description: string }) {
  return (
    <div className="bg-gray-700/80 rounded-lg px-3 py-1">
      <div className="text-white font-bold text-sm">{rank}</div>
      <div className="text-yellow-400 text-xs">{description}</div>
    </div>
  );
}

function RevealedHandCard({
  result,
  pocketCards,
  index,
  previousResult,
}: {
  result: ShowdownResult;
  pocketCards?: CardType[];
  index: number;
  previousResult?: ShowdownResult;
}) {
  const showComparison = previousResult && index > 0;

  return (
    <div
      className={`
        rounded-xl p-4 border-2 animate-slide-up
        ${result.isCorrect
          ? 'bg-gradient-to-br from-green-900/50 to-green-950/50 border-green-500'
          : 'bg-gradient-to-br from-red-900/50 to-red-950/50 border-red-500'
        }
      `}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Header with player info and result */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Chip value badge */}
          <div className={`
            w-10 h-10 rounded-full font-bold text-lg
            flex items-center justify-center border-4
            ${result.isCorrect
              ? 'bg-gradient-to-b from-red-400 to-red-600 border-red-700 text-white'
              : 'bg-gradient-to-b from-gray-400 to-gray-600 border-gray-700 text-white'
            }
            shadow-chip
          `}>
            {result.chipStars}
          </div>
          <div>
            <div className="text-white font-bold text-lg">{result.playerName}</div>
            <div className="text-gray-400 text-sm">
              {result.isCorrect ? 'Valid claim' : 'Invalid claim'}
            </div>
          </div>
        </div>
        <ResultIcon isCorrect={result.isCorrect} />
      </div>

      {/* Cards display */}
      <div className="flex items-center gap-4 mb-3">
        {/* Pocket cards */}
        {pocketCards && (
          <div className="flex gap-1">
            {pocketCards.map((card) => (
              <Card
                key={card.id}
                card={card}
                size="md"
                highlighted={result.isCorrect}
                animate
              />
            ))}
          </div>
        )}

        {/* Arrow separator */}
        <div className="text-gray-500 text-2xl">→</div>

        {/* Hand strength */}
        <HandStrengthBadge
          rank={result.hand.rankName}
          description={result.hand.description}
        />
      </div>

      {/* Comparison indicator */}
      {showComparison && (
        <div className={`
          text-sm px-3 py-1 rounded-full inline-block
          ${result.isCorrect
            ? 'bg-green-600/30 text-green-400'
            : 'bg-red-600/30 text-red-400'
          }
        `}>
          {result.isCorrect
            ? `≥ Previous (${previousResult.hand.rankName})`
            : `< Previous (${previousResult.hand.rankName}) - Must be equal or stronger!`
          }
        </div>
      )}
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
  const isSuccess = allRevealed && results.every(r => r.isCorrect);
  const isFailed = allRevealed && !isSuccess;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-display font-bold text-white mb-2">SHOWDOWN</h2>
        <p className="text-gray-400">
          Players reveal hands in chip order (lowest to highest)
        </p>
      </div>

      {/* Community Cards */}
      <div className="glass-effect rounded-xl p-4 mb-6">
        <h3 className="text-gray-400 text-sm mb-2 text-center uppercase tracking-wider">
          Community Cards
        </h3>
        <div className="flex gap-2 justify-center">
          {communityCards.map((card, index) => (
            <Card
              key={card.id}
              card={card}
              size="md"
              animate
            />
          ))}
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
          <span>Progress</span>
          <span>{results.length} / {showdownOrder.length} revealed</span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isFailed ? 'bg-red-500' : isSuccess ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${(results.length / showdownOrder.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Results list */}
      <div className="space-y-3 mb-6">
        {results.map((result, index) => {
          const pocketCards = revealedPocketCards.get(result.playerId);
          const previousResult = index > 0 ? results[index - 1] : undefined;

          return (
            <RevealedHandCard
              key={result.playerId}
              result={result}
              pocketCards={pocketCards}
              index={index}
              previousResult={previousResult}
            />
          );
        })}
      </div>

      {/* Waiting indicator */}
      {!allRevealed && !isMyTurn && (
        <div className="glass-effect rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span className="text-gray-300">Waiting for next player to reveal...</span>
          </div>
        </div>
      )}

      {/* Final result banner */}
      {allRevealed && (
        <div
          className={`
            rounded-xl p-6 text-center animate-fade-in
            ${isSuccess
              ? 'bg-gradient-to-r from-green-600 to-green-500 shadow-glow-green'
              : 'bg-gradient-to-r from-red-600 to-red-500 shadow-glow-red'
            }
          `}
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            {isSuccess ? (
              <svg className="w-10 h-10 text-yellow-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M5 4h14a2 2 0 012 2v2H3V6a2 2 0 012-2zm-2 6h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8zm7 2v2h4v-2h-4z" />
              </svg>
            ) : (
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            )}
            <h3 className="text-2xl font-display font-bold text-white">
              {isSuccess ? 'TREASURE FOUND!' : 'TRAP TRIGGERED!'}
            </h3>
          </div>
          <p className="text-white/80">
            {isSuccess
              ? 'All hands were revealed in valid order!'
              : 'A hand was weaker than the previous - the trap was sprung!'
            }
          </p>
        </div>
      )}

      {/* Your turn reveal modal */}
      {isMyTurn && !allRevealed && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] animate-fade-in">
          <div className="glass-effect border-2 border-yellow-400 rounded-2xl p-8 shadow-2xl text-center max-w-md mx-4">
            <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 className="text-2xl font-display font-bold text-white mb-2">
              Your Turn!
            </h3>
            <p className="text-gray-300 mb-6">
              Reveal your hand to continue the showdown.
              {results.length > 0 && (
                <span className="block text-yellow-400 mt-2">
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
