import { Server, Socket } from 'socket.io';
import * as roomManager from './roomManager';
import * as gameEngine from './game/gameEngine';
import { GameMode } from './game/types';
import {
  sanitizePlayerName,
  validateRoomCode,
  validateGameMode,
  validateChipId,
  rateLimiter,
} from './validation';

interface SocketData {
  playerId?: string;
  roomCode?: string;
}

// Start rate limiter cleanup
rateLimiter.startCleanup();

export function setupSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log('Client connected:', socket.id);
    const data: SocketData = {};

    // Rate limit middleware for all events
    socket.use((packet, next) => {
      if (!rateLimiter.check(socket.id)) {
        return next(new Error('Rate limit exceeded'));
      }
      next();
    });

    // Create Room
    socket.on('room:create', ({ playerName, gameMode }: { playerName: string; gameMode?: GameMode }) => {
      const validName = sanitizePlayerName(playerName);
      if (!validName) {
        socket.emit('room:error', { message: 'Invalid player name' });
        return;
      }

      const validMode = validateGameMode(gameMode) || 'basic';
      const { room, player } = roomManager.createRoom(validName, validMode);
      data.playerId = player.id;
      data.roomCode = room.code;

      socket.join(room.code);
      socket.emit('room:created', { roomCode: room.code, player, room });
      console.log(`Room ${room.code} created by ${validName}`);
    });

    // Join Room
    socket.on('room:join', ({ roomCode, playerName }: { roomCode: string; playerName: string }) => {
      const validCode = validateRoomCode(roomCode);
      if (!validCode) {
        socket.emit('room:error', { message: 'Invalid room code' });
        return;
      }

      const validName = sanitizePlayerName(playerName);
      if (!validName) {
        socket.emit('room:error', { message: 'Invalid player name' });
        return;
      }

      const result = roomManager.joinRoom(validCode, validName);

      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      const { room, player } = result;
      data.playerId = player.id;
      data.roomCode = room.code;

      socket.join(room.code);
      socket.emit('room:joined', { room, player });
      socket.to(room.code).emit('room:playerJoined', { player, players: room.players });
      console.log(`${validName} joined room ${room.code}`);
    });

    // Leave Room
    socket.on('room:leave', () => {
      if (!data.playerId || !data.roomCode) return;

      const leavingPlayerId = data.playerId;
      const leavingRoomCode = data.roomCode;

      const { room, wasHost } = roomManager.leaveRoom(leavingPlayerId);

      // Notify the leaving player first (before they leave the socket room)
      socket.emit('room:left');

      socket.leave(leavingRoomCode);

      if (room) {
        io.to(leavingRoomCode).emit('room:playerLeft', {
          playerId: leavingPlayerId,
          players: room.players,
          newHost: wasHost ? room.hostId : undefined
        });
      }

      data.playerId = undefined;
      data.roomCode = undefined;
    });

    // Set Game Mode
    socket.on('room:setGameMode', ({ gameMode }: { gameMode: GameMode }) => {
      if (!data.roomCode) return;

      const validMode = validateGameMode(gameMode);
      if (!validMode) {
        socket.emit('room:error', { message: 'Invalid game mode' });
        return;
      }

      const room = roomManager.setGameMode(data.roomCode, validMode);
      if (room) {
        io.to(data.roomCode).emit('room:gameModeChanged', { gameMode: room.gameMode });
      }
    });

    // Start Game
    socket.on('game:start', () => {
      if (!data.roomCode || !data.playerId) return;

      const room = roomManager.getRoom(data.roomCode);
      if (!room || room.hostId !== data.playerId) {
        socket.emit('room:error', { message: 'Only host can start the game' });
        return;
      }

      const result = roomManager.startGame(data.roomCode);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      // Send personalized game state to each player
      room.players.forEach(player => {
        const clientState = gameEngine.toClientGameState(result.gameState, player.id);
        const playerSocket = [...io.sockets.sockets.values()].find(s => {
          // Find socket for this player
          return (s as any).__playerId === player.id;
        });
        // For now, emit to room with playerId filter on client
        io.to(data.roomCode!).emit('game:started', {
          gameState: clientState,
          forPlayer: player.id
        });
      });

      console.log(`Game started in room ${data.roomCode}`);
    });

    // Take Chip
    socket.on('game:takeChip', ({ chipId }: { chipId: string }) => {
      if (!data.roomCode || !data.playerId) return;

      const validChipId = validateChipId(chipId);
      if (!validChipId) {
        socket.emit('game:error', { message: 'Invalid chip' });
        return;
      }

      const room = roomManager.getRoom(data.roomCode);
      if (!room?.gameState) return;

      const updatedState = gameEngine.takeChip(room.gameState, data.playerId, validChipId);
      roomManager.updateGameState(data.roomCode, updatedState);

      // Broadcast chip taken
      io.to(data.roomCode).emit('game:chipTaken', {
        playerId: data.playerId,
        chipId,
        availableChips: updatedState.availableChips,
        players: updatedState.players.map(p => ({
          id: p.id,
          chips: p.chips,
        })),
      });

      // Check if all players have chips for this round
      if (gameEngine.allPlayersHaveChips(updatedState)) {
        const advanced = gameEngine.advanceRound(updatedState);
        roomManager.updateGameState(data.roomCode, advanced);

        // Send state update to each player
        room.players.forEach(player => {
          const clientState = gameEngine.toClientGameState(advanced, player.id);
          io.to(data.roomCode!).emit('game:roundAdvanced', {
            gameState: clientState,
            forPlayer: player.id,
          });
        });
      }
    });

    // Return Chip
    socket.on('game:returnChip', ({ chipId }: { chipId: string }) => {
      if (!data.roomCode || !data.playerId) return;

      const validChipId = validateChipId(chipId);
      if (!validChipId) {
        socket.emit('game:error', { message: 'Invalid chip' });
        return;
      }

      const room = roomManager.getRoom(data.roomCode);
      if (!room?.gameState) return;

      const updatedState = gameEngine.returnChip(room.gameState, data.playerId, validChipId);
      roomManager.updateGameState(data.roomCode, updatedState);

      io.to(data.roomCode).emit('game:chipReturned', {
        playerId: data.playerId,
        chipId,
        availableChips: updatedState.availableChips,
        players: updatedState.players.map(p => ({
          id: p.id,
          chips: p.chips,
        })),
      });
    });

    // Reveal Hand (Showdown)
    socket.on('game:revealHand', () => {
      if (!data.roomCode || !data.playerId) return;

      const room = roomManager.getRoom(data.roomCode);
      if (!room?.gameState) return;

      if (!gameEngine.isPlayerTurnToReveal(room.gameState, data.playerId)) {
        socket.emit('game:error', { message: 'Not your turn to reveal' });
        return;
      }

      let updatedState = gameEngine.revealPlayerHand(room.gameState, data.playerId);

      // Check if showdown is complete
      updatedState = gameEngine.checkShowdownComplete(updatedState);
      roomManager.updateGameState(data.roomCode, updatedState);

      // Broadcast the reveal
      const player = updatedState.players.find(p => p.id === data.playerId);
      io.to(data.roomCode).emit('game:handRevealed', {
        playerId: data.playerId,
        playerName: player?.name,
        hand: player?.revealedHand,
        pocketCards: player?.pocketCards,
        showdownResults: updatedState.showdownResults,
        currentRevealIndex: updatedState.currentRevealIndex,
      });

      // If showdown complete, send result
      if (updatedState.status === 'heist_success' || updatedState.status === 'heist_failed' ||
          updatedState.status === 'game_won' || updatedState.status === 'game_lost') {
        io.to(data.roomCode).emit('game:heistResult', {
          success: updatedState.status === 'heist_success' || updatedState.status === 'game_won',
          vaultsOpened: updatedState.vaultsOpened,
          alarmsTriggered: updatedState.alarmsTriggered,
          status: updatedState.status,
          showdownResults: updatedState.showdownResults,
        });
      }
    });

    // Next Heist
    socket.on('game:nextHeist', () => {
      if (!data.roomCode || !data.playerId) return;

      const room = roomManager.getRoom(data.roomCode);
      if (!room?.gameState) return;

      if (room.hostId !== data.playerId) {
        socket.emit('game:error', { message: 'Only host can start next heist' });
        return;
      }

      const updatedState = gameEngine.startNextHeist(room.gameState);
      roomManager.updateGameState(data.roomCode, updatedState);

      // Send personalized state to each player
      room.players.forEach(player => {
        const clientState = gameEngine.toClientGameState(updatedState, player.id);
        io.to(data.roomCode!).emit('game:heistStarted', {
          gameState: clientState,
          forPlayer: player.id,
        });
      });
    });

    // Return to Lobby
    socket.on('game:returnToLobby', () => {
      if (!data.roomCode || !data.playerId) return;

      const room = roomManager.getRoom(data.roomCode);
      if (!room) return;

      if (room.hostId !== data.playerId) {
        socket.emit('game:error', { message: 'Only host can return to lobby' });
        return;
      }

      const updatedRoom = roomManager.resetGame(data.roomCode);
      if (updatedRoom) {
        io.to(data.roomCode).emit('room:returnedToLobby', { room: updatedRoom });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);

      if (data.playerId && data.roomCode) {
        const room = roomManager.setPlayerConnected(data.playerId, false);
        if (room) {
          socket.to(data.roomCode).emit('room:playerDisconnected', {
            playerId: data.playerId,
            players: room.players,
          });
        }
      }
    });
  });
}
