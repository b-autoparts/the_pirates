import { v4 as uuidv4 } from 'uuid';
import { Room, Player, GameMode, GameState } from './game/types';
import { createGame, startHeist } from './game/gameEngine';
import { MIN_PLAYERS, MAX_PLAYERS } from './game/constants';

const rooms = new Map<string, Room>();
const playerRooms = new Map<string, string>(); // playerId -> roomCode

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Ensure unique
  if (rooms.has(code)) return generateRoomCode();
  return code;
}

export function createRoom(hostName: string, gameMode: GameMode = 'basic'): { room: Room; player: Player } {
  const code = generateRoomCode();
  const playerId = uuidv4();

  const player: Player = {
    id: playerId,
    name: hostName,
    isHost: true,
    isConnected: true,
    pocketCards: [],
    chips: [],
    isReady: false,
  };

  const room: Room = {
    code,
    hostId: playerId,
    players: [player],
    maxPlayers: MAX_PLAYERS,
    gameMode,
    gameState: null,
    createdAt: new Date(),
  };

  rooms.set(code, room);
  playerRooms.set(playerId, code);

  return { room, player };
}

export function joinRoom(roomCode: string, playerName: string): { room: Room; player: Player } | { error: string } {
  const room = rooms.get(roomCode.toUpperCase());

  if (!room) {
    return { error: 'Room not found' };
  }

  if (room.players.length >= room.maxPlayers) {
    return { error: 'Room is full' };
  }

  if (room.gameState) {
    return { error: 'Game already in progress' };
  }

  const playerId = uuidv4();
  const player: Player = {
    id: playerId,
    name: playerName,
    isHost: false,
    isConnected: true,
    pocketCards: [],
    chips: [],
    isReady: false,
  };

  room.players.push(player);
  playerRooms.set(playerId, roomCode);

  return { room, player };
}

export function leaveRoom(playerId: string): { room: Room | null; wasHost: boolean } {
  const roomCode = playerRooms.get(playerId);
  if (!roomCode) return { room: null, wasHost: false };

  const room = rooms.get(roomCode);
  if (!room) return { room: null, wasHost: false };

  const wasHost = room.hostId === playerId;
  room.players = room.players.filter(p => p.id !== playerId);
  playerRooms.delete(playerId);

  // If no players left, delete the room
  if (room.players.length === 0) {
    rooms.delete(roomCode);
    return { room: null, wasHost };
  }

  // If host left, assign new host
  if (wasHost && room.players.length > 0) {
    room.players[0].isHost = true;
    room.hostId = room.players[0].id;
  }

  return { room, wasHost };
}

export function getRoom(roomCode: string): Room | undefined {
  return rooms.get(roomCode.toUpperCase());
}

export function getRoomByPlayerId(playerId: string): Room | undefined {
  const roomCode = playerRooms.get(playerId);
  if (!roomCode) return undefined;
  return rooms.get(roomCode);
}

export function setPlayerConnected(playerId: string, connected: boolean): Room | undefined {
  const room = getRoomByPlayerId(playerId);
  if (!room) return undefined;

  const player = room.players.find(p => p.id === playerId);
  if (player) {
    player.isConnected = connected;
  }

  return room;
}

export function startGame(roomCode: string): { gameState: GameState } | { error: string } {
  const room = rooms.get(roomCode);

  if (!room) {
    return { error: 'Room not found' };
  }

  if (room.players.length < MIN_PLAYERS) {
    return { error: `Need at least ${MIN_PLAYERS} players to start` };
  }

  if (room.gameState) {
    return { error: 'Game already in progress' };
  }

  const gameState = createGame(room.players, room.gameMode, roomCode);
  const startedGame = startHeist(gameState);
  room.gameState = startedGame;

  return { gameState: startedGame };
}

export function updateGameState(roomCode: string, gameState: GameState): void {
  const room = rooms.get(roomCode);
  if (room) {
    room.gameState = gameState;
  }
}

export function setGameMode(roomCode: string, mode: GameMode): Room | undefined {
  const room = rooms.get(roomCode);
  if (room && !room.gameState) {
    room.gameMode = mode;
  }
  return room;
}

export function resetGame(roomCode: string): Room | undefined {
  const room = rooms.get(roomCode);
  if (room) {
    room.gameState = null;
    room.players = room.players.map(p => ({
      ...p,
      pocketCards: [],
      chips: [],
      revealedHand: undefined,
      isReady: false,
    }));
  }
  return room;
}
