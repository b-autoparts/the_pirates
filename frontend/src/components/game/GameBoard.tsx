'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { getSocket } from '@/lib/socket';
import { VaultAlarmTracker } from './VaultAlarmTracker';
import { CommunityCards } from './CommunityCards';
import { PlayerHand } from './PlayerHand';
import { OtherPlayer } from './OtherPlayer';
import { ChipSelector, ChipGrabEvent } from './ChipSelector';
import { Showdown } from './Showdown';
import { HandRankingsModal } from './HandRankingsModal';
import { FlyingChip, useFlyingChip } from './FlyingChip';
import { PokerTableFixed } from './PokerTable';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ChipColor, ROUND_NAMES, Card, Chip as ChipType } from '@/types';
import { ChipGrabInfo } from '@/components/ui/Chip';

const ROUND_CHIP_COLORS: Record<string, ChipColor> = {
  pre_flop: 'white',
  flop: 'yellow',
  turn: 'orange',
  river: 'red',
  showdown: 'red',
};

export function GameBoard() {
  const { gameState, playerId } = useGameStore();
  const [revealedPocketCards, setRevealedPocketCards] = useState<Map<string, Card[]>>(new Map());
  const [showHandRankings, setShowHandRankings] = useState(false);
  const [chipNotification, setChipNotification] = useState<string | null>(null);
  const socket = getSocket();

  // Flying chip animation
  const { flyingChip, landingChipId, startFlyingChip, handleFlyingComplete } = useFlyingChip();
  const playerChipAreaRef = useRef<HTMLDivElement>(null);

  const handleTakeChip = useCallback((chipId: string, grabEvent?: ChipGrabEvent) => {
    // Start flying animation if we have position data
    if (grabEvent && playerChipAreaRef.current) {
      const destRect = playerChipAreaRef.current.getBoundingClientRect();
      startFlyingChip({
        chip: grabEvent.chip,
        startX: grabEvent.sourceRect.left,
        startY: grabEvent.sourceRect.top,
        endX: destRect.left + destRect.width / 2 - 24, // Center the chip (48px / 2 = 24)
        endY: destRect.top + destRect.height / 2 - 24,
      });
    }
    socket.emit('game:takeChip', { chipId });
  }, [socket, startFlyingChip]);

  const handleReturnChip = useCallback((chipId: string) => {
    socket.emit('game:returnChip', { chipId });
  }, [socket]);

  const handleOtherPlayerChipClick = useCallback((chip: ChipType, grabInfo?: ChipGrabInfo) => {
    // Start flying animation if we have position data
    if (grabInfo && playerChipAreaRef.current) {
      const destRect = playerChipAreaRef.current.getBoundingClientRect();
      startFlyingChip({
        chip: grabInfo.chip,
        startX: grabInfo.sourceRect.left,
        startY: grabInfo.sourceRect.top,
        endX: destRect.left + destRect.width / 2 - 16, // Center for small chip (32px / 2 = 16)
        endY: destRect.top + destRect.height / 2 - 16,
      });
    }
    // Take chip from another player
    socket.emit('game:takeChip', { chipId: chip.id });
  }, [socket, startFlyingChip]);

  const handleRevealHand = useCallback(() => {
    socket.emit('game:revealHand');
  }, [socket]);

  const handleNextHeist = useCallback(() => {
    socket.emit('game:nextHeist');
  }, [socket]);

  const handleReturnToLobby = useCallback(() => {
    socket.emit('game:returnToLobby');
  }, [socket]);

  useEffect(() => {
    const handleHandRevealed = (data: { playerId: string; pocketCards: Card[] }) => {
      setRevealedPocketCards(prev => new Map(prev).set(data.playerId, data.pocketCards));
    };

    const handleHeistStarted = () => {
      // Clear revealed cards when a new heist starts
      setRevealedPocketCards(new Map());
    };

    const handleChipTaken = (data: { playerId: string; chipId: string; players: any[] }) => {
      // Check if this chip was taken from the current player
      const currentState = useGameStore.getState().gameState;
      const myId = useGameStore.getState().playerId;

      if (!currentState || !myId || data.playerId === myId) return;

      // Find if the current player had this chip before
      const myPlayer = currentState.players.find(p => p.id === myId);
      const hadChip = myPlayer?.chips.some(c => c.id === data.chipId);

      if (hadChip) {
        // Find who took it
        const taker = currentState.players.find(p => p.id === data.playerId);
        const takerName = taker?.name || 'Someone';
        setChipNotification(`${takerName} took your chip!`);

        // Auto-dismiss after 2 seconds
        setTimeout(() => {
          setChipNotification(null);
        }, 2000);
      }
    };

    socket.on('game:handRevealed', handleHandRevealed);
    socket.on('game:heistStarted', handleHeistStarted);
    socket.on('game:chipTaken', handleChipTaken);

    return () => {
      socket.off('game:handRevealed', handleHandRevealed);
      socket.off('game:heistStarted', handleHeistStarted);
      socket.off('game:chipTaken', handleChipTaken);
    };
  }, [socket]);

  if (!gameState || !playerId) {
    return <div className="text-white text-center p-8">Loading game...</div>;
  }

  const currentPlayer = gameState.players.find(p => p.id === playerId);
  const otherPlayers = gameState.players.filter(p => p.id !== playerId);
  const currentChipColor = ROUND_CHIP_COLORS[gameState.currentRound];
  const myCurrentChip = currentPlayer?.chips.find(c => c.color === currentChipColor);

  const isHost = currentPlayer?.isHost;
  const gameEnded = gameState.status === 'game_won' || gameState.status === 'game_lost';
  const heistEnded = gameState.status === 'heist_success' || gameState.status === 'heist_failed';

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-950 p-2 sm:p-4 pb-48 sm:pb-40 overflow-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 sm:mb-6">
        <VaultAlarmTracker
          vaultsOpened={gameState.vaultsOpened}
          alarmsTriggered={gameState.alarmsTriggered}
          currentHeist={gameState.currentHeist}
        />
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="bg-gray-800/80 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg">
            <span className="text-white font-semibold text-sm sm:text-base">
              {ROUND_NAMES[gameState.currentRound]}
            </span>
          </div>
          <button
            onClick={() => setShowHandRankings(true)}
            className="bg-gray-800/90 hover:bg-gray-700 text-white rounded-full w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center border border-gray-600 text-base sm:text-lg font-bold"
            title="View hand rankings"
            aria-label="View hand rankings"
          >
            ?
          </button>
        </div>
      </div>

      {/* Game Area */}
      {gameState.currentRound === 'showdown' ? (
        <Showdown
          results={gameState.showdownResults}
          showdownOrder={gameState.showdownOrder}
          currentRevealIndex={gameState.currentRevealIndex}
          myPlayerId={playerId}
          communityCards={gameState.communityCards}
          onReveal={handleRevealHand}
          revealedPocketCards={revealedPocketCards}
        />
      ) : (
        <PokerTableFixed
          players={gameState.players.map((player) => ({
            id: player.id,
            element: (
              <OtherPlayer
                key={player.id}
                player={player}
                revealedCards={revealedPocketCards.get(player.id)}
                onChipClick={
                  // Only allow taking chips if not in showdown and player doesn't have one of that color
                  gameState.currentRound !== 'showdown' && !myCurrentChip
                    ? handleOtherPlayerChipClick
                    : undefined
                }
                clickableChipColor={currentChipColor}
              />
            ),
          }))}
          currentPlayerId={playerId}
          centerContent={
            <div className="flex flex-col items-center gap-4">
              {/* Community Cards */}
              <div>
                <CommunityCards cards={gameState.communityCards} />
              </div>

              {/* Chip Selector */}
              <ChipSelector
                availableChips={gameState.availableChips}
                currentColor={currentChipColor}
                myChip={myCurrentChip}
                onTakeChip={handleTakeChip}
                onReturnChip={handleReturnChip}
              />
            </div>
          }
        />
      )}

      {/* Current Player Hand */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent pt-4 sm:pt-8 pb-2 sm:pb-4 z-40 pointer-events-none">
        <div className="flex justify-center items-end gap-2 sm:gap-4 pointer-events-auto px-2">
          <div className="flex flex-col items-center min-w-0">
            {/* Your Chip - on top of cards */}
            <div
              ref={playerChipAreaRef}
              className={`
                bg-gray-800/90 rounded-lg p-1.5 sm:p-2 border border-gray-600 mb-1 sm:mb-2
                flex items-center gap-1.5 sm:gap-2 min-h-[44px] sm:min-h-[56px] min-w-[120px] sm:min-w-[140px]
                ${!myCurrentChip && gameState.currentRound !== 'showdown' ? 'border-dashed border-green-500/50' : ''}
              `}
            >
              {myCurrentChip && gameState.currentRound !== 'showdown' ? (
                <>
                  <span className="text-gray-400 text-[10px] sm:text-xs hidden sm:inline">Your Chip:</span>
                  <Chip
                    chip={myCurrentChip}
                    onClick={() => handleReturnChip(myCurrentChip.id)}
                    size="sm"
                    selected
                    landing={landingChipId === myCurrentChip.id}
                  />
                  <span className="text-gray-500 text-[10px] sm:text-xs">(tap to return)</span>
                </>
              ) : gameState.currentRound !== 'showdown' ? (
                <span className="text-green-500/70 text-[10px] sm:text-xs w-full text-center">Select a chip above</span>
              ) : null}
            </div>
            <PlayerHand
              cards={gameState.myPocketCards}
              chips={currentPlayer?.chips || []}
              playerName={currentPlayer?.name || 'You'}
              isCurrentPlayer
            />
          </div>
          {/* Hand Strength Display - to the right of cards */}
          {gameState.myCurrentHand && gameState.currentRound !== 'showdown' && (
            <div className="bg-gray-800/90 rounded-lg p-2 sm:p-3 border border-gray-700 max-w-[120px] sm:max-w-none">
              <div className="text-gray-400 text-[10px] sm:text-xs mb-0.5 sm:mb-1">Your Hand</div>
              <div className="text-white font-bold text-xs sm:text-base">{gameState.myCurrentHand.rankName}</div>
              <div className="text-yellow-400 text-[10px] sm:text-sm">{gameState.myCurrentHand.description}</div>
            </div>
          )}
        </div>
      </div>

      {/* Chip Taken Notification */}
      {chipNotification && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[90]">
          <div className="bg-red-600 text-white px-6 py-4 rounded-lg shadow-2xl text-lg font-bold animate-pulse">
            {chipNotification}
          </div>
        </div>
      )}

      {/* Hand Rankings Modal */}
      <HandRankingsModal
        isOpen={showHandRankings}
        onClose={() => setShowHandRankings(false)}
      />

      {/* Flying Chip Animation */}
      {flyingChip && (
        <FlyingChip data={flyingChip} onComplete={handleFlyingComplete} />
      )}

      {/* Game End / Heist End Controls - Inline element */}
      {(gameEnded || heistEnded) && (
        <div className="max-w-5xl mx-auto px-2 sm:px-4 mt-4 sm:mt-6 mb-32">
          <div className={`
            rounded-xl p-6 text-center animate-fade-in
            ${gameState.status === 'game_won' || gameState.status === 'heist_success'
              ? 'bg-gradient-to-r from-green-900/80 to-green-800/80 border-2 border-green-500'
              : 'bg-gradient-to-r from-red-900/80 to-red-800/80 border-2 border-red-500'
            }
          `}>
            {gameState.status === 'game_won' && (
              <>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <svg className="w-10 h-10 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <h2 className="text-3xl font-display font-bold text-yellow-400">
                    VICTORY!
                  </h2>
                  <svg className="w-10 h-10 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
                <p className="text-white mb-4">The crew found all three treasures!</p>
              </>
            )}
            {gameState.status === 'game_lost' && (
              <>
                <h2 className="text-3xl font-display font-bold text-red-400 mb-3">
                  BUSTED!
                </h2>
                <p className="text-white mb-4">The crew triggered too many traps!</p>
              </>
            )}
            {gameState.status === 'heist_success' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 4h14a2 2 0 012 2v2H3V6a2 2 0 012-2zm-2 6h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8zm7 2v2h4v-2h-4z" />
                  </svg>
                  <div className="text-left">
                    <h2 className="text-lg sm:text-xl font-display font-bold text-green-400">
                      Treasure Found!
                    </h2>
                    <p className="text-gray-300 text-xs sm:text-sm">
                      Treasures: {gameState.vaultsOpened}/3 | Traps: {gameState.alarmsTriggered}/3
                    </p>
                  </div>
                </div>
                <div>
                  {isHost ? (
                    <Button onClick={handleNextHeist} variant="primary" size="md">
                      Next Expedition
                    </Button>
                  ) : (
                    <span className="text-gray-400 text-sm">Waiting for host...</span>
                  )}
                </div>
              </div>
            )}
            {gameState.status === 'heist_failed' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <svg className="w-6 h-6 sm:w-8 sm:h-8 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                  <div className="text-left">
                    <h2 className="text-lg sm:text-xl font-display font-bold text-red-400">
                      Trap Triggered!
                    </h2>
                    <p className="text-gray-300 text-xs sm:text-sm">
                      Treasures: {gameState.vaultsOpened}/3 | Traps: {gameState.alarmsTriggered}/3
                    </p>
                  </div>
                </div>
                <div>
                  {isHost ? (
                    <Button onClick={handleNextHeist} variant="primary" size="md">
                      Next Expedition
                    </Button>
                  ) : (
                    <span className="text-gray-400 text-sm">Waiting for host...</span>
                  )}
                </div>
              </div>
            )}

            {/* Game end actions (centered, for final victory/defeat) */}
            {gameEnded && (
              <div className="mt-4">
                {isHost ? (
                  <Button onClick={handleReturnToLobby} variant="secondary" size="lg">
                    Return to Lobby
                  </Button>
                ) : (
                  <p className="text-gray-400">Waiting for host...</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
