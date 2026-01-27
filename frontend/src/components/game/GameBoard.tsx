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
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-950 p-4 pb-40 overflow-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <VaultAlarmTracker
          vaultsOpened={gameState.vaultsOpened}
          alarmsTriggered={gameState.alarmsTriggered}
          currentHeist={gameState.currentHeist}
        />
        <div className="flex items-center gap-2">
          <div className="bg-gray-800/80 px-4 py-2 rounded-lg">
            <span className="text-white font-semibold">
              {ROUND_NAMES[gameState.currentRound]}
            </span>
          </div>
          <button
            onClick={() => setShowHandRankings(true)}
            className="bg-gray-800/90 hover:bg-gray-700 text-white rounded-full w-10 h-10 flex items-center justify-center border border-gray-600 text-lg font-bold"
            title="View hand rankings"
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
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent pt-8 pb-4 z-40">
        <div className="flex justify-center items-end gap-4">
          <div className="flex flex-col items-center">
            {/* Your Chip - on top of cards */}
            <div
              ref={playerChipAreaRef}
              className={`
                bg-gray-800/90 rounded-lg p-2 border border-gray-600 mb-2
                flex items-center gap-2 min-h-[56px] min-w-[140px]
                ${!myCurrentChip && gameState.currentRound !== 'showdown' ? 'border-dashed border-green-500/50' : ''}
              `}
            >
              {myCurrentChip && gameState.currentRound !== 'showdown' ? (
                <>
                  <span className="text-gray-400 text-xs">Your Chip:</span>
                  <Chip
                    chip={myCurrentChip}
                    onClick={() => handleReturnChip(myCurrentChip.id)}
                    size="md"
                    selected
                    landing={landingChipId === myCurrentChip.id}
                  />
                  <span className="text-gray-500 text-xs">(click to return)</span>
                </>
              ) : gameState.currentRound !== 'showdown' ? (
                <span className="text-green-500/70 text-xs w-full text-center">Select a chip above</span>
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
            <div className="bg-gray-800/90 rounded-lg p-3 border border-gray-700">
              <div className="text-gray-400 text-xs mb-1">Your Hand</div>
              <div className="text-white font-bold">{gameState.myCurrentHand.rankName}</div>
              <div className="text-yellow-400 text-sm">{gameState.myCurrentHand.description}</div>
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

      {/* Game End / Heist End Controls */}
      {(gameEnded || heistEnded) && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-8 text-center max-w-md">
            {gameState.status === 'game_won' && (
              <>
                <h2 className="text-3xl font-bold text-yellow-400 mb-4">
                  VICTORY!
                </h2>
                <p className="text-white mb-6">The Pirates found all three treasures!</p>
              </>
            )}
            {gameState.status === 'game_lost' && (
              <>
                <h2 className="text-3xl font-bold text-red-400 mb-4">
                  BUSTED!
                </h2>
                <p className="text-white mb-6">The Pirates triggered too many traps!</p>
              </>
            )}
            {gameState.status === 'heist_success' && (
              <>
                <h2 className="text-2xl font-bold text-green-400 mb-4">
                  Treasure Found!
                </h2>
                <p className="text-white mb-6">
                  Treasures: {gameState.vaultsOpened}/3 | Traps: {gameState.alarmsTriggered}/3
                </p>
              </>
            )}
            {gameState.status === 'heist_failed' && (
              <>
                <h2 className="text-2xl font-bold text-red-400 mb-4">
                  Trap Triggered!
                </h2>
                <p className="text-white mb-6">
                  Treasures: {gameState.vaultsOpened}/3 | Traps: {gameState.alarmsTriggered}/3
                </p>
              </>
            )}

            {isHost && !gameEnded && (
              <Button onClick={handleNextHeist} variant="primary" size="lg">
                Start Next Expedition
              </Button>
            )}

            {isHost && gameEnded && (
              <Button onClick={handleReturnToLobby} variant="secondary" size="lg">
                Return to Lobby
              </Button>
            )}

            {!isHost && (
              <p className="text-gray-400">Waiting for host...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
