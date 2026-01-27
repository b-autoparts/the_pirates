import * as roomManager from './roomManager';

describe('roomManager', () => {
  beforeEach(() => {
    // Reset rooms between tests
    roomManager.clearAllRooms();
    roomManager.stopCleanup();
  });

  afterAll(() => {
    roomManager.stopCleanup();
  });

  describe('createRoom', () => {
    it('should create a room with a unique code', () => {
      const { room, player } = roomManager.createRoom('TestHost');

      expect(room.code).toBeDefined();
      expect(room.code).toHaveLength(6);
    });

    it('should create a host player', () => {
      const { room, player } = roomManager.createRoom('TestHost');

      expect(player.name).toBe('TestHost');
      expect(player.isHost).toBe(true);
      expect(player.isConnected).toBe(true);
    });

    it('should add the host to the room', () => {
      const { room, player } = roomManager.createRoom('TestHost');

      expect(room.players).toHaveLength(1);
      expect(room.players[0].id).toBe(player.id);
      expect(room.hostId).toBe(player.id);
    });

    it('should set default game mode to basic', () => {
      const { room } = roomManager.createRoom('TestHost');

      expect(room.gameMode).toBe('basic');
    });

    it('should allow setting a different game mode', () => {
      const { room } = roomManager.createRoom('TestHost', 'advanced');

      expect(room.gameMode).toBe('advanced');
    });

    it('should store the room for later retrieval', () => {
      const { room } = roomManager.createRoom('TestHost');
      const retrieved = roomManager.getRoom(room.code);

      expect(retrieved).toBeDefined();
      expect(retrieved?.code).toBe(room.code);
    });
  });

  describe('joinRoom', () => {
    it('should allow a player to join an existing room', () => {
      const { room } = roomManager.createRoom('Host');
      const result = roomManager.joinRoom(room.code, 'NewPlayer');

      expect('error' in result).toBe(false);
      if (!('error' in result)) {
        expect(result.player.name).toBe('NewPlayer');
        expect(result.room.players).toHaveLength(2);
      }
    });

    it('should return error for non-existent room', () => {
      const result = roomManager.joinRoom('FAKE00', 'Player');

      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toBe('Room not found');
      }
    });

    it('should handle case-insensitive room codes', () => {
      const { room } = roomManager.createRoom('Host');
      const lowerCode = room.code.toLowerCase();
      const result = roomManager.joinRoom(lowerCode, 'Player');

      expect('error' in result).toBe(false);
    });

    it('should return error when room is full', () => {
      const { room } = roomManager.createRoom('Host');

      // Fill up the room (max 10 players)
      for (let i = 0; i < 9; i++) {
        roomManager.joinRoom(room.code, `Player${i}`);
      }

      const result = roomManager.joinRoom(room.code, 'OneMore');
      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toBe('Room is full');
      }
    });

    it('should return error when game is in progress', () => {
      const { room } = roomManager.createRoom('Host');

      // Add enough players and start
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      roomManager.startGame(room.code);

      const result = roomManager.joinRoom(room.code, 'LatePlayer');
      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toBe('Game already in progress');
      }
    });

    it('should set new player as not host', () => {
      const { room } = roomManager.createRoom('Host');
      const result = roomManager.joinRoom(room.code, 'NewPlayer');

      if (!('error' in result)) {
        expect(result.player.isHost).toBe(false);
      }
    });
  });

  describe('leaveRoom', () => {
    it('should remove player from room', () => {
      const { room, player } = roomManager.createRoom('Host');
      const result2 = roomManager.joinRoom(room.code, 'Player2');

      if (!('error' in result2)) {
        roomManager.leaveRoom(result2.player.id);
        const updatedRoom = roomManager.getRoom(room.code);

        expect(updatedRoom?.players).toHaveLength(1);
      }
    });

    it('should assign new host when host leaves', () => {
      const { room, player } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'Player2');

      const { room: updatedRoom, wasHost } = roomManager.leaveRoom(player.id);

      expect(wasHost).toBe(true);
      expect(updatedRoom?.hostId).not.toBe(player.id);
      expect(updatedRoom?.players[0].isHost).toBe(true);
    });

    it('should delete room when last player leaves', () => {
      const { room, player } = roomManager.createRoom('Host');

      roomManager.leaveRoom(player.id);

      const retrieved = roomManager.getRoom(room.code);
      expect(retrieved).toBeUndefined();
    });

    it('should return null room for non-existent player', () => {
      const { room, wasHost } = roomManager.leaveRoom('nonexistent');

      expect(room).toBeNull();
      expect(wasHost).toBe(false);
    });
  });

  describe('getRoom', () => {
    it('should return undefined for non-existent room', () => {
      const room = roomManager.getRoom('FAKE00');

      expect(room).toBeUndefined();
    });

    it('should return the room if it exists', () => {
      const { room } = roomManager.createRoom('Host');
      const retrieved = roomManager.getRoom(room.code);

      expect(retrieved).toBeDefined();
      expect(retrieved?.code).toBe(room.code);
    });
  });

  describe('getRoomByPlayerId', () => {
    it('should return the room containing the player', () => {
      const { room, player } = roomManager.createRoom('Host');
      const retrieved = roomManager.getRoomByPlayerId(player.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.code).toBe(room.code);
    });

    it('should return undefined for unknown player', () => {
      const retrieved = roomManager.getRoomByPlayerId('unknown');

      expect(retrieved).toBeUndefined();
    });
  });

  describe('setPlayerConnected', () => {
    it('should update player connected status', () => {
      const { room, player } = roomManager.createRoom('Host');

      roomManager.setPlayerConnected(player.id, false);
      const updatedRoom = roomManager.getRoom(room.code);

      expect(updatedRoom?.players[0].isConnected).toBe(false);
    });

    it('should return the updated room', () => {
      const { room, player } = roomManager.createRoom('Host');

      const result = roomManager.setPlayerConnected(player.id, false);

      expect(result).toBeDefined();
      expect(result?.players[0].isConnected).toBe(false);
    });

    it('should return undefined for unknown player', () => {
      const result = roomManager.setPlayerConnected('unknown', false);

      expect(result).toBeUndefined();
    });
  });

  describe('startGame', () => {
    it('should start a game with enough players', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');

      const result = roomManager.startGame(room.code);

      expect('error' in result).toBe(false);
      if (!('error' in result)) {
        expect(result.gameState).toBeDefined();
        expect(result.gameState.status).toBe('in_progress');
      }
    });

    it('should return error for non-existent room', () => {
      const result = roomManager.startGame('FAKE00');

      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toBe('Room not found');
      }
    });

    it('should return error with fewer than 2 players', () => {
      const { room } = roomManager.createRoom('Host');
      // Only 1 player (the host), need at least 2

      const result = roomManager.startGame(room.code);

      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toContain('Need at least');
      }
    });

    it('should return error if game already in progress', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      roomManager.startGame(room.code);

      const result = roomManager.startGame(room.code);

      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error).toBe('Game already in progress');
      }
    });

    it('should deal cards to all players', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');

      const result = roomManager.startGame(room.code);

      if (!('error' in result)) {
        result.gameState.players.forEach(p => {
          expect(p.pocketCards).toHaveLength(2);
        });
      }
    });
  });

  describe('updateGameState', () => {
    it('should update the game state of a room', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      const startResult = roomManager.startGame(room.code);

      if (!('error' in startResult)) {
        const modifiedState = { ...startResult.gameState, currentHeist: 5 };
        roomManager.updateGameState(room.code, modifiedState);

        const updatedRoom = roomManager.getRoom(room.code);
        expect(updatedRoom?.gameState?.currentHeist).toBe(5);
      }
    });
  });

  describe('setGameMode', () => {
    it('should change the game mode', () => {
      const { room } = roomManager.createRoom('Host');

      roomManager.setGameMode(room.code, 'professional');
      const updated = roomManager.getRoom(room.code);

      expect(updated?.gameMode).toBe('professional');
    });

    it('should not change mode if game is in progress', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      roomManager.startGame(room.code);

      roomManager.setGameMode(room.code, 'professional');
      const updated = roomManager.getRoom(room.code);

      expect(updated?.gameMode).toBe('basic');
    });

    it('should return undefined for non-existent room', () => {
      const result = roomManager.setGameMode('FAKE00', 'advanced');

      expect(result).toBeUndefined();
    });
  });

  describe('resetGame', () => {
    it('should clear game state', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      roomManager.startGame(room.code);

      roomManager.resetGame(room.code);
      const updated = roomManager.getRoom(room.code);

      expect(updated?.gameState).toBeNull();
    });

    it('should reset player cards and chips', () => {
      const { room } = roomManager.createRoom('Host');
      roomManager.joinRoom(room.code, 'P2');
      roomManager.joinRoom(room.code, 'P3');
      roomManager.startGame(room.code);

      roomManager.resetGame(room.code);
      const updated = roomManager.getRoom(room.code);

      updated?.players.forEach(p => {
        expect(p.pocketCards).toHaveLength(0);
        expect(p.chips).toHaveLength(0);
      });
    });

    it('should return undefined for non-existent room', () => {
      const result = roomManager.resetGame('FAKE00');

      expect(result).toBeUndefined();
    });
  });

  describe('Garbage Collection', () => {
    describe('getRoomCount and getPlayerCount', () => {
      it('should track room count', () => {
        expect(roomManager.getRoomCount()).toBe(0);

        roomManager.createRoom('Host1');
        expect(roomManager.getRoomCount()).toBe(1);

        roomManager.createRoom('Host2');
        expect(roomManager.getRoomCount()).toBe(2);
      });

      it('should track player count', () => {
        expect(roomManager.getPlayerCount()).toBe(0);

        const { room } = roomManager.createRoom('Host');
        expect(roomManager.getPlayerCount()).toBe(1);

        roomManager.joinRoom(room.code, 'Player2');
        expect(roomManager.getPlayerCount()).toBe(2);
      });
    });

    describe('clearAllRooms', () => {
      it('should remove all rooms and players', () => {
        const { room } = roomManager.createRoom('Host1');
        roomManager.joinRoom(room.code, 'Player');
        roomManager.createRoom('Host2');

        expect(roomManager.getRoomCount()).toBe(2);
        expect(roomManager.getPlayerCount()).toBe(3);

        roomManager.clearAllRooms();

        expect(roomManager.getRoomCount()).toBe(0);
        expect(roomManager.getPlayerCount()).toBe(0);
      });
    });

    describe('setPlayerConnected tracks disconnect time', () => {
      it('should track when all players disconnect', () => {
        const { room, player } = roomManager.createRoom('Host');
        const result = roomManager.joinRoom(room.code, 'Player2');

        if (!('error' in result)) {
          // Disconnect both players
          roomManager.setPlayerConnected(player.id, false);
          roomManager.setPlayerConnected(result.player.id, false);

          // Room should still exist (cleanup hasn't run yet)
          expect(roomManager.getRoom(room.code)).toBeDefined();
        }
      });

      it('should clear disconnect time when a player reconnects', () => {
        const { room, player } = roomManager.createRoom('Host');

        // Disconnect
        roomManager.setPlayerConnected(player.id, false);

        // Reconnect
        roomManager.setPlayerConnected(player.id, true);

        // Room should still exist
        expect(roomManager.getRoom(room.code)).toBeDefined();
      });
    });

    describe('cleanupStaleRooms', () => {
      it('should not clean up rooms with connected players', () => {
        const { room } = roomManager.createRoom('Host');

        const cleaned = roomManager.cleanupStaleRooms();

        expect(cleaned).toBe(0);
        expect(roomManager.getRoom(room.code)).toBeDefined();
      });

      it('should not clean up recently disconnected rooms', () => {
        const { room, player } = roomManager.createRoom('Host');

        // Disconnect the player
        roomManager.setPlayerConnected(player.id, false);

        // Cleanup immediately - should not clean (not stale yet)
        const cleaned = roomManager.cleanupStaleRooms();

        expect(cleaned).toBe(0);
        expect(roomManager.getRoom(room.code)).toBeDefined();
      });

      it('should clean up rooms that have been disconnected long enough', () => {
        const { room, player } = roomManager.createRoom('Host');
        const roomCode = room.code;

        // Disconnect the player
        roomManager.setPlayerConnected(player.id, false);

        // Mock Date.now to simulate time passing (31+ minutes, STALE_ROOM_TIMEOUT is 30 min)
        const originalDateNow = Date.now;
        Date.now = jest.fn(() => originalDateNow() + 31 * 60 * 1000);

        try {
          const cleaned = roomManager.cleanupStaleRooms();

          expect(cleaned).toBe(1);
          expect(roomManager.getRoom(roomCode)).toBeUndefined();
        } finally {
          Date.now = originalDateNow;
        }
      });

      it('should clean up player references when cleaning stale rooms', () => {
        const { room, player } = roomManager.createRoom('Host');
        const joinResult = roomManager.joinRoom(room.code, 'Player2');

        if (!('error' in joinResult)) {
          // Disconnect both players
          roomManager.setPlayerConnected(player.id, false);
          roomManager.setPlayerConnected(joinResult.player.id, false);

          const originalDateNow = Date.now;
          Date.now = jest.fn(() => originalDateNow() + 31 * 60 * 1000);

          try {
            const initialPlayerCount = roomManager.getPlayerCount();
            roomManager.cleanupStaleRooms();

            // Players should be cleaned up too
            expect(roomManager.getPlayerCount()).toBeLessThan(initialPlayerCount);
          } finally {
            Date.now = originalDateNow;
          }
        }
      });
    });

    describe('cleanupOldRooms', () => {
      it('should not clean up young rooms', () => {
        const { room } = roomManager.createRoom('Host');

        const cleaned = roomManager.cleanupOldRooms();

        expect(cleaned).toBe(0);
        expect(roomManager.getRoom(room.code)).toBeDefined();
      });

      it('should clean up rooms older than max age', () => {
        const { room, player } = roomManager.createRoom('Host');
        const roomCode = room.code;

        // Mock Date.now to simulate time passing (25+ hours)
        const originalDateNow = Date.now;
        Date.now = jest.fn(() => originalDateNow() + 26 * 60 * 60 * 1000);

        try {
          const cleaned = roomManager.cleanupOldRooms();

          expect(cleaned).toBe(1);
          expect(roomManager.getRoom(roomCode)).toBeUndefined();
        } finally {
          Date.now = originalDateNow;
        }
      });

      it('should clean up player references when cleaning old rooms', () => {
        const { room } = roomManager.createRoom('Host');
        roomManager.joinRoom(room.code, 'Player2');

        const originalDateNow = Date.now;
        Date.now = jest.fn(() => originalDateNow() + 26 * 60 * 60 * 1000);

        try {
          const initialPlayerCount = roomManager.getPlayerCount();
          roomManager.cleanupOldRooms();

          expect(roomManager.getPlayerCount()).toBeLessThan(initialPlayerCount);
        } finally {
          Date.now = originalDateNow;
        }
      });
    });

    describe('runCleanup', () => {
      it('should run both cleanup functions', () => {
        const { room } = roomManager.createRoom('Host');

        const result = roomManager.runCleanup();

        expect(result.staleRooms).toBe(0);
        expect(result.oldRooms).toBe(0);
        expect(roomManager.getRoom(room.code)).toBeDefined();
      });
    });

    describe('startCleanup and stopCleanup', () => {
      it('should start and stop cleanup without errors', () => {
        // Start cleanup
        roomManager.startCleanup(60000);

        // Should be idempotent
        roomManager.startCleanup(60000);

        // Stop cleanup
        roomManager.stopCleanup();

        // Should be idempotent
        roomManager.stopCleanup();
      });
    });
  });
});
