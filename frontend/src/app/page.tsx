'use client';

import { useEffect, useState, useCallback } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { getSocket, connectSocket } from '@/lib/socket';
import { CreateJoinRoom } from '@/components/lobby/CreateJoinRoom';
import { Lobby } from '@/components/lobby/Lobby';
import { GameBoard } from '@/components/game/GameBoard';
import { ClientGameState, Player, Room } from '@/types';

export default function Home() {
  const {
    isConnected,
    setConnected,
    playerId,
    setPlayer,
    room,
    setRoom,
    updatePlayers,
    gameState,
    setGameState,
    updateChips,
    reset,
  } = useGameStore();

  const [error, setError] = useState<string>();

  useEffect(() => {
    connectSocket();
    const socket = getSocket();

    socket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    // Room events
    socket.on('room:created', ({ roomCode, player, room }: { roomCode: string; player: Player; room: Room }) => {
      setPlayer(player.id, player.name);
      setRoom(room);
      setError(undefined);
    });

    socket.on('room:joined', ({ room, player }: { room: Room; player: Player }) => {
      setPlayer(player.id, player.name);
      setRoom(room);
      setError(undefined);
    });

    socket.on('room:playerJoined', ({ players }: { players: Player[] }) => {
      updatePlayers(players);
    });

    socket.on('room:playerLeft', ({ players }: { players: Player[] }) => {
      updatePlayers(players);
    });

    socket.on('room:left', () => {
      // Reset state when we leave the room
      reset();
    });

    socket.on('room:playerDisconnected', ({ players }: { players: Player[] }) => {
      updatePlayers(players);
    });

    socket.on('room:gameModeChanged', ({ gameMode }: { gameMode: string }) => {
      setRoom(room ? { ...room, gameMode: gameMode as any } : null);
    });

    socket.on('room:error', ({ message }: { message: string }) => {
      setError(message);
    });

    socket.on('room:returnedToLobby', ({ room: updatedRoom }: { room: Room }) => {
      setRoom(updatedRoom);
      setGameState(null);
    });

    // Game events
    socket.on('game:started', ({ gameState: state, forPlayer }: { gameState: ClientGameState; forPlayer: string }) => {
      const currentPlayerId = useGameStore.getState().playerId;
      if (forPlayer === currentPlayerId) {
        setGameState(state);
      }
    });

    socket.on('game:roundAdvanced', ({ gameState: state, forPlayer }: { gameState: ClientGameState; forPlayer: string }) => {
      const currentPlayerId = useGameStore.getState().playerId;
      if (forPlayer === currentPlayerId) {
        setGameState(state);
      }
    });

    socket.on('game:heistStarted', ({ gameState: state, forPlayer }: { gameState: ClientGameState; forPlayer: string }) => {
      const currentPlayerId = useGameStore.getState().playerId;
      if (forPlayer === currentPlayerId) {
        setGameState(state);
      }
    });

    socket.on('game:chipTaken', ({ availableChips, players }: any) => {
      updateChips(availableChips, players);
    });

    socket.on('game:chipReturned', ({ availableChips, players }: any) => {
      updateChips(availableChips, players);
    });

    socket.on('game:heistResult', ({ status, vaultsOpened, alarmsTriggered, showdownResults }: any) => {
      const currentState = useGameStore.getState().gameState;
      if (currentState) {
        setGameState({
          ...currentState,
          status,
          vaultsOpened,
          alarmsTriggered,
          showdownResults,
        });
      }
    });

    socket.on('game:handRevealed', ({ showdownResults, currentRevealIndex }: any) => {
      const currentState = useGameStore.getState().gameState;
      if (currentState) {
        setGameState({
          ...currentState,
          showdownResults,
          currentRevealIndex,
        });
      }
    });

    socket.on('game:error', ({ message }: { message: string }) => {
      console.error('Game error:', message);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('room:created');
      socket.off('room:joined');
      socket.off('room:playerJoined');
      socket.off('room:playerLeft');
      socket.off('room:left');
      socket.off('room:playerDisconnected');
      socket.off('room:gameModeChanged');
      socket.off('room:error');
      socket.off('room:returnedToLobby');
      socket.off('game:started');
      socket.off('game:roundAdvanced');
      socket.off('game:heistStarted');
      socket.off('game:chipTaken');
      socket.off('game:chipReturned');
      socket.off('game:heistResult');
      socket.off('game:handRevealed');
      socket.off('game:error');
    };
  }, []);

  const handleCreateRoom = useCallback((playerName: string) => {
    const socket = getSocket();
    socket.emit('room:create', { playerName, gameMode: 'basic' });
  }, []);

  const handleJoinRoom = useCallback((roomCode: string, playerName: string) => {
    const socket = getSocket();
    socket.emit('room:join', { roomCode, playerName });
  }, []);

  // Show game board if in game
  if (gameState) {
    return <GameBoard />;
  }

  // Show lobby if in room
  if (room && playerId) {
    return (
      <main className="min-h-screen p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">THE PIRATES</h1>
          <p className="text-gray-400">The Cooperative Poker Game</p>
        </div>
        <Lobby />
      </main>
    );
  }

  // Show create/join room
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4">THE PIRATES</h1>
        <p className="text-xl text-gray-400">The Cooperative Poker Game</p>
        <p className="text-gray-500 mt-2">
          {isConnected ? (
            <span className="text-green-400">Connected</span>
          ) : (
            <span className="text-yellow-400">Connecting...</span>
          )}
        </p>
      </div>
      <CreateJoinRoom
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        error={error}
      />
    </main>
  );
}
