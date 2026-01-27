'use client';

import { useCallback } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/Button';
import { GameMode } from '@/types';

export function Lobby() {
  const { room, playerId } = useGameStore();
  const socket = getSocket();

  const handleStartGame = useCallback(() => {
    socket.emit('game:start');
  }, [socket]);

  const handleLeaveRoom = useCallback(() => {
    socket.emit('room:leave');
  }, [socket]);

  const handleCopyCode = useCallback(() => {
    if (!room?.code) return;

    // Try modern clipboard API first, fallback to legacy method
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(room.code).catch(() => {
        fallbackCopy(room.code);
      });
    } else {
      fallbackCopy(room.code);
    }
  }, [room?.code]);

  const fallbackCopy = (text: string) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      console.error('Copy failed:', err);
    }
    document.body.removeChild(textArea);
  };

  const handleSetGameMode = useCallback((mode: GameMode) => {
    socket.emit('room:setGameMode', { gameMode: mode });
  }, [socket]);

  if (!room) {
    return <div className="text-white">Loading...</div>;
  }

  const isHost = room.hostId === playerId;
  const canStart = room.players.length >= 3;

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Room: {room.code}</h2>
          <Button onClick={handleCopyCode} variant="secondary" size="sm">
            Copy Code
          </Button>
        </div>

        <div className="mb-6">
          <h3 className="text-gray-400 text-sm mb-2">
            Players ({room.players.length}/{room.maxPlayers}):
          </h3>
          <div className="space-y-2">
            {room.players.map((player) => (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  player.id === playerId ? 'bg-green-900/50' : 'bg-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {player.isHost && <span className="text-yellow-400">&#9733;</span>}
                  <span className="text-white">{player.name}</span>
                  {player.id === playerId && (
                    <span className="text-gray-400 text-sm">(You)</span>
                  )}
                </div>
                <span className={player.isConnected ? 'text-green-400' : 'text-red-400'}>
                  {player.isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            ))}

            {Array(room.maxPlayers - room.players.length).fill(null).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="p-3 rounded-lg bg-gray-700/50 border-2 border-dashed border-gray-600"
              >
                <span className="text-gray-500">Empty slot</span>
              </div>
            ))}
          </div>
        </div>

        {isHost && (
          <div className="mb-6">
            <h3 className="text-gray-400 text-sm mb-2">Game Mode:</h3>
            <div className="grid grid-cols-2 gap-2">
              {(['basic', 'advanced', 'professional', 'master_thief'] as GameMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => handleSetGameMode(mode)}
                  className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                    room.gameMode === mode
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {mode.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </button>
              ))}
            </div>
          </div>
        )}

        {!isHost && (
          <div className="mb-6">
            <p className="text-gray-400 text-sm">
              Game Mode: <span className="text-white font-medium">
                {room.gameMode.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <Button onClick={handleLeaveRoom} variant="danger" className="flex-1">
            Leave Room
          </Button>
          {isHost && (
            <Button
              onClick={handleStartGame}
              disabled={!canStart}
              className="flex-1"
            >
              {canStart ? 'Start Game' : `Need ${3 - room.players.length} more`}
            </Button>
          )}
        </div>
      </div>

      <div className="text-center text-gray-400 text-sm">
        <p>Share the room code with your friends!</p>
        <p>Minimum 3 players required to start.</p>
      </div>
    </div>
  );
}
