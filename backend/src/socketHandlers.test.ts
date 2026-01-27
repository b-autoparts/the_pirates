import { Server, Socket } from 'socket.io';
import { setupSocketHandlers } from './socketHandlers';
import * as roomManager from './roomManager';
import * as gameEngine from './game/gameEngine';

// Mock dependencies
jest.mock('./roomManager');
jest.mock('./game/gameEngine');

// Helper to create mock room
function createMockRoom(overrides: Partial<any> = {}) {
  return {
    code: 'ABC123',
    players: [],
    hostId: 'player_1',
    gameMode: 'basic' as const,
    gameState: null,
    maxPlayers: 10,
    createdAt: new Date(),
    ...overrides,
  };
}

// Helper to create mock player
function createMockPlayer(overrides: Partial<any> = {}) {
  return {
    id: 'player_1',
    name: 'TestPlayer',
    isHost: true,
    isConnected: true,
    pocketCards: [],
    chips: [],
    isReady: false,
    ...overrides,
  };
}

describe('socketHandlers', () => {
  let mockIo: any;
  let mockSocket: any;
  let eventHandlers: Record<string, Function>;
  let mockRoomManager: jest.Mocked<typeof roomManager>;
  let mockGameEngine: jest.Mocked<typeof gameEngine>;

  beforeEach(() => {
    eventHandlers = {};

    mockSocket = {
      id: 'socket_123',
      on: jest.fn((event: string, handler: Function) => {
        eventHandlers[event] = handler;
      }),
      emit: jest.fn(),
      join: jest.fn(),
      leave: jest.fn(),
      to: jest.fn().mockReturnValue({
        emit: jest.fn(),
      }),
      use: jest.fn(), // Rate limit middleware
    };

    mockIo = {
      on: jest.fn((event: string, handler: Function) => {
        if (event === 'connection') {
          handler(mockSocket);
        }
      }),
      to: jest.fn().mockReturnValue({
        emit: jest.fn(),
      }),
      sockets: {
        sockets: new Map(),
      },
    };

    mockRoomManager = roomManager as jest.Mocked<typeof roomManager>;
    mockGameEngine = gameEngine as jest.Mocked<typeof gameEngine>;

    // Reset all mocks
    jest.clearAllMocks();

    // Setup handlers
    setupSocketHandlers(mockIo as unknown as Server);
  });

  describe('connection', () => {
    it('should register event handlers on connection', () => {
      expect(mockSocket.on).toHaveBeenCalledWith('room:create', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('room:join', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('room:leave', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('game:start', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('game:takeChip', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('game:returnChip', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('game:revealHand', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('disconnect', expect.any(Function));
    });
  });

  describe('room:create', () => {
    it('should create a room and emit room:created', () => {
      const mockRoom = createMockRoom();
      const mockPlayer = createMockPlayer();

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });

      eventHandlers['room:create']({ playerName: 'TestPlayer', gameMode: 'basic' });

      expect(mockRoomManager.createRoom).toHaveBeenCalledWith('TestPlayer', 'basic');
      expect(mockSocket.join).toHaveBeenCalledWith('ABC123');
      expect(mockSocket.emit).toHaveBeenCalledWith('room:created', {
        roomCode: 'ABC123',
        player: mockPlayer,
        room: mockRoom,
      });
    });

    it('should use default game mode if not provided', () => {
      const mockRoom = createMockRoom();
      const mockPlayer = createMockPlayer();

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });

      eventHandlers['room:create']({ playerName: 'TestPlayer' });

      expect(mockRoomManager.createRoom).toHaveBeenCalledWith('TestPlayer', 'basic');
    });
  });

  describe('room:join', () => {
    it('should join an existing room and emit room:joined', () => {
      const mockRoom = createMockRoom();
      const mockPlayer = createMockPlayer({ id: 'player_2', name: 'Joiner', isHost: false });

      mockRoomManager.joinRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });

      eventHandlers['room:join']({ roomCode: 'ABC123', playerName: 'Joiner' });

      expect(mockRoomManager.joinRoom).toHaveBeenCalledWith('ABC123', 'Joiner');
      expect(mockSocket.join).toHaveBeenCalledWith('ABC123');
      expect(mockSocket.emit).toHaveBeenCalledWith('room:joined', {
        room: mockRoom,
        player: mockPlayer,
      });
    });

    it('should emit room:error for non-existent room', () => {
      mockRoomManager.joinRoom.mockReturnValue({ error: 'Room not found' });

      eventHandlers['room:join']({ roomCode: 'FAKE00', playerName: 'Player' });

      expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
        message: 'Room not found',
      });
    });
  });

  describe('room:leave', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom();
      const mockPlayer = createMockPlayer();

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      eventHandlers['room:create']({ playerName: 'TestPlayer' });
      mockSocket.emit.mockClear();
    });

    it('should emit room:left to the leaving player', () => {
      mockRoomManager.leaveRoom.mockReturnValue({ room: null, wasHost: false });

      eventHandlers['room:leave']();

      expect(mockSocket.emit).toHaveBeenCalledWith('room:left');
    });

    it('should leave the socket room', () => {
      mockRoomManager.leaveRoom.mockReturnValue({ room: null, wasHost: false });

      eventHandlers['room:leave']();

      expect(mockSocket.leave).toHaveBeenCalledWith('ABC123');
    });

    it('should broadcast to remaining players if room still exists', () => {
      const remainingRoom = createMockRoom({
        players: [createMockPlayer({ id: 'player_2', name: 'Other' })],
        hostId: 'player_2',
      });
      mockRoomManager.leaveRoom.mockReturnValue({ room: remainingRoom, wasHost: true });

      eventHandlers['room:leave']();

      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should do nothing if not in a room', () => {
      const newEventHandlers: Record<string, Function> = {};
      const newMockSocket = {
        id: 'socket_new',
        on: jest.fn((event: string, handler: Function) => {
          newEventHandlers[event] = handler;
        }),
        emit: jest.fn(),
        join: jest.fn(),
        leave: jest.fn(),
        to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        use: jest.fn(),
      };

      mockIo.on.mockImplementation((event: string, handler: Function) => {
        if (event === 'connection') {
          handler(newMockSocket);
        }
      });

      setupSocketHandlers(mockIo as unknown as Server);

      newEventHandlers['room:leave']();

      expect(newMockSocket.emit).not.toHaveBeenCalled();
      expect(newMockSocket.leave).not.toHaveBeenCalled();
    });
  });

  describe('room:setGameMode', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom();
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should change game mode and broadcast to room', () => {
      const updatedRoom = createMockRoom({ gameMode: 'advanced' as const });
      mockRoomManager.setGameMode.mockReturnValue(updatedRoom);

      eventHandlers['room:setGameMode']({ gameMode: 'advanced' });

      expect(mockRoomManager.setGameMode).toHaveBeenCalledWith('ABC123', 'advanced');
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should not broadcast if setGameMode returns undefined', () => {
      mockRoomManager.setGameMode.mockReturnValue(undefined);

      eventHandlers['room:setGameMode']({ gameMode: 'advanced' });

      expect(mockIo.to).not.toHaveBeenCalled();
    });

    it('should emit error for invalid game mode', () => {
      eventHandlers['room:setGameMode']({ gameMode: 'invalid_mode' });

      expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
        message: 'Invalid game mode',
      });
      expect(mockRoomManager.setGameMode).not.toHaveBeenCalled();
    });
  });

  describe('game:start', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [
          createMockPlayer({ id: 'player_1', name: 'Host' }),
          createMockPlayer({ id: 'player_2', name: 'P2', isHost: false }),
          createMockPlayer({ id: 'player_3', name: 'P3', isHost: false }),
        ],
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should start the game and emit to all players', () => {
      const mockGameState = { players: [], status: 'in_progress' as const } as any;
      mockRoomManager.startGame.mockReturnValue({ gameState: mockGameState });
      mockGameEngine.toClientGameState.mockReturnValue({} as any);

      eventHandlers['game:start']();

      expect(mockRoomManager.startGame).toHaveBeenCalledWith('ABC123');
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit error if not host', () => {
      const nonHostRoom = createMockRoom({ hostId: 'different_player' });
      mockRoomManager.getRoom.mockReturnValue(nonHostRoom);

      eventHandlers['game:start']();

      expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
        message: 'Only host can start the game',
      });
    });

    it('should emit error if startGame fails', () => {
      mockRoomManager.startGame.mockReturnValue({ error: 'Need at least 3 players' });

      eventHandlers['game:start']();

      expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
        message: 'Need at least 3 players',
      });
    });
  });

  describe('game:takeChip', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host' })],
        gameState: {
          players: [{ id: 'player_1', chips: [] }],
          availableChips: [{ id: 'chip_1', color: 'white', stars: 1 }],
        },
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom as any);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should broadcast chip taken to all players', () => {
      const updatedState = {
        players: [{ id: 'player_1', chips: [{ id: 'chip_1' }] }],
        availableChips: [],
      };
      mockGameEngine.takeChip.mockReturnValue(updatedState as any);
      mockGameEngine.allPlayersHaveChips.mockReturnValue(false);

      eventHandlers['game:takeChip']({ chipId: 'chip_1' });

      expect(mockGameEngine.takeChip).toHaveBeenCalled();
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should advance round when all players have chips', () => {
      const updatedState = {
        players: [{ id: 'player_1', chips: [{ id: 'chip_1' }] }],
        availableChips: [],
      };
      const advancedState = {
        players: [{ id: 'player_1', chips: [{ id: 'chip_1' }] }],
        availableChips: [{ id: 'chip_2' }],
        currentRound: 'flop',
      };
      mockGameEngine.takeChip.mockReturnValue(updatedState as any);
      mockGameEngine.allPlayersHaveChips.mockReturnValue(true);
      mockGameEngine.advanceRound.mockReturnValue(advancedState as any);
      mockGameEngine.toClientGameState.mockReturnValue({} as any);

      eventHandlers['game:takeChip']({ chipId: 'chip_1' });

      expect(mockGameEngine.advanceRound).toHaveBeenCalled();
      expect(mockRoomManager.updateGameState).toHaveBeenCalledTimes(2);
    });

    it('should do nothing if not in a room', () => {
      const newEventHandlers: Record<string, Function> = {};
      const newMockSocket = {
        id: 'socket_new',
        on: jest.fn((event: string, handler: Function) => {
          newEventHandlers[event] = handler;
        }),
        emit: jest.fn(),
        join: jest.fn(),
        leave: jest.fn(),
        to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        use: jest.fn(),
      };

      mockIo.on.mockImplementation((event: string, handler: Function) => {
        if (event === 'connection') {
          handler(newMockSocket);
        }
      });

      setupSocketHandlers(mockIo as unknown as Server);
      mockIo.to.mockClear();

      newEventHandlers['game:takeChip']({ chipId: 'chip_1' });

      expect(mockIo.to).not.toHaveBeenCalled();
    });

    it('should emit error for invalid chip id', () => {
      eventHandlers['game:takeChip']({ chipId: 'invalid-chip!' });

      expect(mockSocket.emit).toHaveBeenCalledWith('game:error', {
        message: 'Invalid chip',
      });
      expect(mockGameEngine.takeChip).not.toHaveBeenCalled();
    });
  });

  describe('game:returnChip', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host', chips: [{ id: 'chip_1' }] })],
        gameState: {
          players: [{ id: 'player_1', chips: [{ id: 'chip_1' }] }],
          availableChips: [],
        },
      });
      const mockPlayer = createMockPlayer({ name: 'Host', chips: [{ id: 'chip_1' }] });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom as any);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should broadcast chip returned to all players', () => {
      const updatedState = {
        players: [{ id: 'player_1', chips: [] }],
        availableChips: [{ id: 'chip_1' }],
      };
      mockGameEngine.returnChip.mockReturnValue(updatedState as any);

      eventHandlers['game:returnChip']({ chipId: 'chip_1' });

      expect(mockGameEngine.returnChip).toHaveBeenCalled();
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit error for invalid chip id', () => {
      eventHandlers['game:returnChip']({ chipId: 'invalid-chip!' });

      expect(mockSocket.emit).toHaveBeenCalledWith('game:error', {
        message: 'Invalid chip',
      });
      expect(mockGameEngine.returnChip).not.toHaveBeenCalled();
    });
  });

  describe('game:revealHand', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host' })],
        gameState: {
          players: [{ id: 'player_1', chips: [], pocketCards: [], revealedHand: null }],
          availableChips: [],
          currentRound: 'showdown',
          showdownOrder: ['player_1'],
          currentRevealIndex: 0,
          showdownResults: [],
        },
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom as any);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should reveal hand and broadcast to all players', () => {
      const updatedState = {
        players: [{ id: 'player_1', name: 'Host', chips: [], pocketCards: [], revealedHand: { rank: 'pair' } }],
        showdownResults: [{ playerId: 'player_1', isCorrect: true }],
        currentRevealIndex: 1,
        status: 'in_progress',
      };
      mockGameEngine.isPlayerTurnToReveal.mockReturnValue(true);
      mockGameEngine.revealPlayerHand.mockReturnValue(updatedState as any);
      mockGameEngine.checkShowdownComplete.mockReturnValue(updatedState as any);

      eventHandlers['game:revealHand']();

      expect(mockGameEngine.revealPlayerHand).toHaveBeenCalled();
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit error if not player turn', () => {
      mockGameEngine.isPlayerTurnToReveal.mockReturnValue(false);

      eventHandlers['game:revealHand']();

      expect(mockSocket.emit).toHaveBeenCalledWith('game:error', {
        message: 'Not your turn to reveal',
      });
    });

    it('should emit heistResult when showdown completes with success', () => {
      const updatedState = {
        players: [{ id: 'player_1', name: 'Host', chips: [], pocketCards: [], revealedHand: { rank: 'pair' } }],
        showdownResults: [{ playerId: 'player_1', isCorrect: true }],
        currentRevealIndex: 1,
        status: 'heist_success',
        vaultsOpened: 1,
        alarmsTriggered: 0,
      };
      mockGameEngine.isPlayerTurnToReveal.mockReturnValue(true);
      mockGameEngine.revealPlayerHand.mockReturnValue(updatedState as any);
      mockGameEngine.checkShowdownComplete.mockReturnValue(updatedState as any);

      eventHandlers['game:revealHand']();

      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit heistResult when showdown completes with failure', () => {
      const updatedState = {
        players: [{ id: 'player_1', name: 'Host', chips: [], pocketCards: [], revealedHand: { rank: 'pair' } }],
        showdownResults: [{ playerId: 'player_1', isCorrect: false }],
        currentRevealIndex: 1,
        status: 'heist_failed',
        vaultsOpened: 0,
        alarmsTriggered: 1,
      };
      mockGameEngine.isPlayerTurnToReveal.mockReturnValue(true);
      mockGameEngine.revealPlayerHand.mockReturnValue(updatedState as any);
      mockGameEngine.checkShowdownComplete.mockReturnValue(updatedState as any);

      eventHandlers['game:revealHand']();

      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });
  });

  describe('game:nextHeist', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host' })],
        gameState: {
          players: [{ id: 'player_1' }],
          status: 'heist_success',
        },
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom as any);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should start next heist and broadcast', () => {
      const updatedState = {
        players: [{ id: 'player_1' }],
        currentHeist: 2,
        status: 'in_progress',
      };
      mockGameEngine.startNextHeist.mockReturnValue(updatedState as any);
      mockGameEngine.toClientGameState.mockReturnValue({} as any);

      eventHandlers['game:nextHeist']();

      expect(mockGameEngine.startNextHeist).toHaveBeenCalled();
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit error if not host', () => {
      const nonHostRoom = createMockRoom({
        hostId: 'different_player',
        gameState: { players: [] },
      });
      mockRoomManager.getRoom.mockReturnValue(nonHostRoom as any);

      eventHandlers['game:nextHeist']();

      expect(mockSocket.emit).toHaveBeenCalledWith('game:error', {
        message: 'Only host can start next heist',
      });
    });
  });

  describe('game:returnToLobby', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host' })],
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      mockRoomManager.getRoom.mockReturnValue(mockRoom as any);
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockIo.to.mockClear();
    });

    it('should return to lobby and broadcast', () => {
      const updatedRoom = createMockRoom({
        players: [{ id: 'player_1' }],
      });
      mockRoomManager.resetGame.mockReturnValue(updatedRoom as any);

      eventHandlers['game:returnToLobby']();

      expect(mockRoomManager.resetGame).toHaveBeenCalledWith('ABC123');
      expect(mockIo.to).toHaveBeenCalledWith('ABC123');
    });

    it('should emit error if not host', () => {
      const nonHostRoom = createMockRoom({ hostId: 'different_player' });
      mockRoomManager.getRoom.mockReturnValue(nonHostRoom as any);

      eventHandlers['game:returnToLobby']();

      expect(mockSocket.emit).toHaveBeenCalledWith('game:error', {
        message: 'Only host can return to lobby',
      });
    });

    it('should not broadcast if resetGame returns undefined', () => {
      mockRoomManager.resetGame.mockReturnValue(undefined);

      eventHandlers['game:returnToLobby']();

      expect(mockIo.to).not.toHaveBeenCalled();
    });
  });

  describe('input validation', () => {
    describe('room:create with invalid input', () => {
      it('should emit error for empty player name', () => {
        eventHandlers['room:create']({ playerName: '' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid player name',
        });
        expect(mockRoomManager.createRoom).not.toHaveBeenCalled();
      });

      it('should emit error for player name with only special characters', () => {
        eventHandlers['room:create']({ playerName: '!!@@##' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid player name',
        });
        expect(mockRoomManager.createRoom).not.toHaveBeenCalled();
      });
    });

    describe('room:join with invalid input', () => {
      it('should emit error for invalid room code format', () => {
        eventHandlers['room:join']({ roomCode: 'INVALID', playerName: 'Player' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid room code',
        });
        expect(mockRoomManager.joinRoom).not.toHaveBeenCalled();
      });

      it('should emit error for empty room code', () => {
        eventHandlers['room:join']({ roomCode: '', playerName: 'Player' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid room code',
        });
        expect(mockRoomManager.joinRoom).not.toHaveBeenCalled();
      });

      it('should emit error for empty player name when joining', () => {
        eventHandlers['room:join']({ roomCode: 'ABC123', playerName: '' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid player name',
        });
        expect(mockRoomManager.joinRoom).not.toHaveBeenCalled();
      });

      it('should emit error for player name with only special characters when joining', () => {
        eventHandlers['room:join']({ roomCode: 'ABC123', playerName: '###' });

        expect(mockSocket.emit).toHaveBeenCalledWith('room:error', {
          message: 'Invalid player name',
        });
        expect(mockRoomManager.joinRoom).not.toHaveBeenCalled();
      });
    });
  });

  describe('disconnect', () => {
    beforeEach(() => {
      const mockRoom = createMockRoom({
        players: [createMockPlayer({ name: 'Host' })],
      });
      const mockPlayer = createMockPlayer({ name: 'Host' });

      mockRoomManager.createRoom.mockReturnValue({ room: mockRoom, player: mockPlayer });
      eventHandlers['room:create']({ playerName: 'Host' });
      mockSocket.emit.mockClear();
      mockSocket.to.mockClear();
    });

    it('should mark player as disconnected', () => {
      const updatedRoom = createMockRoom({
        players: [{ id: 'player_1', isConnected: false }],
      });
      mockRoomManager.setPlayerConnected.mockReturnValue(updatedRoom as any);

      eventHandlers['disconnect']();

      expect(mockRoomManager.setPlayerConnected).toHaveBeenCalledWith('player_1', false);
      expect(mockSocket.to).toHaveBeenCalledWith('ABC123');
    });

    it('should do nothing if not in a room', () => {
      const newEventHandlers: Record<string, Function> = {};
      const newMockSocket = {
        id: 'socket_new',
        on: jest.fn((event: string, handler: Function) => {
          newEventHandlers[event] = handler;
        }),
        emit: jest.fn(),
        join: jest.fn(),
        leave: jest.fn(),
        to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        use: jest.fn(),
      };

      mockIo.on.mockImplementation((event: string, handler: Function) => {
        if (event === 'connection') {
          handler(newMockSocket);
        }
      });

      setupSocketHandlers(mockIo as unknown as Server);
      mockRoomManager.setPlayerConnected.mockClear();

      newEventHandlers['disconnect']();

      expect(mockRoomManager.setPlayerConnected).not.toHaveBeenCalled();
    });
  });
});
