import { act } from '@testing-library/react';
import { useGameStore } from './gameStore';
import { ClientGameState, Room, Player, Chip, ShowdownResult, Card } from '@/types';

// Reset store before each test
beforeEach(() => {
  act(() => {
    useGameStore.getState().reset();
    useGameStore.setState({ isConnected: false });
  });
});

describe('gameStore', () => {
  describe('connection state', () => {
    it('should start with isConnected as false', () => {
      expect(useGameStore.getState().isConnected).toBe(false);
    });

    it('should update connection state', () => {
      act(() => {
        useGameStore.getState().setConnected(true);
      });
      expect(useGameStore.getState().isConnected).toBe(true);

      act(() => {
        useGameStore.getState().setConnected(false);
      });
      expect(useGameStore.getState().isConnected).toBe(false);
    });
  });

  describe('player state', () => {
    it('should start with null player', () => {
      expect(useGameStore.getState().playerId).toBeNull();
      expect(useGameStore.getState().playerName).toBeNull();
    });

    it('should set player id and name', () => {
      act(() => {
        useGameStore.getState().setPlayer('player_123', 'TestPlayer');
      });

      expect(useGameStore.getState().playerId).toBe('player_123');
      expect(useGameStore.getState().playerName).toBe('TestPlayer');
    });
  });

  describe('room state', () => {
    const mockRoom: Room = {
      code: 'ABC123',
      hostId: 'player_1',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, pocketCards: [], chips: [], isReady: false },
        { id: 'player_2', name: 'Player2', isHost: false, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ],
      maxPlayers: 10,
      gameMode: 'basic',
      gameState: null,
      createdAt: new Date(),
    };

    it('should start with null room', () => {
      expect(useGameStore.getState().room).toBeNull();
    });

    it('should set room', () => {
      act(() => {
        useGameStore.getState().setRoom(mockRoom);
      });

      expect(useGameStore.getState().room).toEqual(mockRoom);
    });

    it('should clear room when set to null', () => {
      act(() => {
        useGameStore.getState().setRoom(mockRoom);
      });
      act(() => {
        useGameStore.getState().setRoom(null);
      });

      expect(useGameStore.getState().room).toBeNull();
    });

    it('should update players in room', () => {
      act(() => {
        useGameStore.getState().setRoom(mockRoom);
      });

      const newPlayers: Player[] = [
        ...mockRoom.players,
        { id: 'player_3', name: 'Player3', isHost: false, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ];

      act(() => {
        useGameStore.getState().updatePlayers(newPlayers);
      });

      expect(useGameStore.getState().room?.players).toHaveLength(3);
      expect(useGameStore.getState().room?.players[2].name).toBe('Player3');
    });

    it('should not update players if room is null', () => {
      const newPlayers: Player[] = [
        { id: 'player_1', name: 'Test', isHost: true, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ];

      act(() => {
        useGameStore.getState().updatePlayers(newPlayers);
      });

      expect(useGameStore.getState().room).toBeNull();
    });
  });

  describe('game state', () => {
    const mockGameState: ClientGameState = {
      roomCode: 'ABC123',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, hasCards: true, cardCount: 2, chips: [], isReady: false },
        { id: 'player_2', name: 'Player2', isHost: false, isConnected: true, hasCards: true, cardCount: 2, chips: [], isReady: false },
      ],
      myPocketCards: [
        { suit: 'hearts', value: 14, id: 'h14' },
        { suit: 'spades', value: 13, id: 's13' },
      ],
      communityCards: [],
      availableChips: [
        { id: 'white_1', color: 'white', stars: 1, ownerId: null, locked: false },
        { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
      ],
      currentRound: 'pre_flop',
      currentHeist: 1,
      vaultsOpened: 0,
      alarmsTriggered: 0,
      showdownOrder: [],
      currentRevealIndex: 0,
      showdownResults: [],
      gameMode: 'basic',
      status: 'in_progress',
    };

    it('should start with null game state', () => {
      expect(useGameStore.getState().gameState).toBeNull();
    });

    it('should set game state', () => {
      act(() => {
        useGameStore.getState().setGameState(mockGameState);
      });

      expect(useGameStore.getState().gameState).toEqual(mockGameState);
    });

    it('should clear game state when set to null', () => {
      act(() => {
        useGameStore.getState().setGameState(mockGameState);
      });
      act(() => {
        useGameStore.getState().setGameState(null);
      });

      expect(useGameStore.getState().gameState).toBeNull();
    });
  });

  describe('chip updates', () => {
    const mockGameState: ClientGameState = {
      roomCode: 'ABC123',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, hasCards: true, cardCount: 2, chips: [], isReady: false },
        { id: 'player_2', name: 'Player2', isHost: false, isConnected: true, hasCards: true, cardCount: 2, chips: [], isReady: false },
      ],
      myPocketCards: [],
      communityCards: [],
      availableChips: [
        { id: 'white_1', color: 'white', stars: 1, ownerId: null, locked: false },
        { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
      ],
      currentRound: 'pre_flop',
      currentHeist: 1,
      vaultsOpened: 0,
      alarmsTriggered: 0,
      showdownOrder: [],
      currentRevealIndex: 0,
      showdownResults: [],
      gameMode: 'basic',
      status: 'in_progress',
    };

    it('should update chips for players', () => {
      act(() => {
        useGameStore.getState().setGameState(mockGameState);
      });

      const newAvailableChips: Chip[] = [
        { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
      ];
      const playerChips = [
        { id: 'player_1', chips: [{ id: 'white_1', color: 'white' as const, stars: 1, ownerId: 'player_1', locked: false }] },
      ];

      act(() => {
        useGameStore.getState().updateChips(newAvailableChips, playerChips);
      });

      const state = useGameStore.getState().gameState;
      expect(state?.availableChips).toHaveLength(1);
      expect(state?.players[0].chips).toHaveLength(1);
      expect(state?.players[0].chips[0].id).toBe('white_1');
    });

    it('should not update chips if game state is null', () => {
      act(() => {
        useGameStore.getState().updateChips([], []);
      });

      expect(useGameStore.getState().gameState).toBeNull();
    });
  });

  describe('showdown', () => {
    const mockGameState: ClientGameState = {
      roomCode: 'ABC123',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, hasCards: true, cardCount: 2, chips: [], isReady: false },
      ],
      myPocketCards: [],
      communityCards: [],
      availableChips: [],
      currentRound: 'showdown',
      currentHeist: 1,
      vaultsOpened: 0,
      alarmsTriggered: 0,
      showdownOrder: ['player_1'],
      currentRevealIndex: 0,
      showdownResults: [],
      gameMode: 'basic',
      status: 'in_progress',
    };

    it('should add showdown result', () => {
      act(() => {
        useGameStore.getState().setGameState(mockGameState);
      });

      const result: ShowdownResult = {
        playerId: 'player_1',
        playerName: 'Host',
        hand: {
          rank: 'pair',
          rankName: 'Pair',
          cards: [],
          description: 'Pair of Aces',
          score: 200,
        },
        chipStars: 1,
        isCorrect: true,
      };

      act(() => {
        useGameStore.getState().addShowdownResult(result);
      });

      const state = useGameStore.getState().gameState;
      expect(state?.showdownResults).toHaveLength(1);
      expect(state?.showdownResults[0].playerId).toBe('player_1');
      expect(state?.currentRevealIndex).toBe(1);
    });

    it('should not add showdown result if game state is null', () => {
      const result: ShowdownResult = {
        playerId: 'player_1',
        playerName: 'Host',
        hand: { rank: 'pair', rankName: 'Pair', cards: [], description: '', score: 0 },
        chipStars: 1,
        isCorrect: true,
      };

      act(() => {
        useGameStore.getState().addShowdownResult(result);
      });

      expect(useGameStore.getState().gameState).toBeNull();
    });

    it('should reveal player cards', () => {
      act(() => {
        useGameStore.getState().setGameState(mockGameState);
      });

      const hand = { rank: 'pair', rankName: 'Pair', cards: [], description: '', score: 0 };

      act(() => {
        useGameStore.getState().revealPlayerCards('player_1', [], hand);
      });

      const state = useGameStore.getState().gameState;
      expect(state?.players[0].revealedHand).toEqual(hand);
    });
  });

  describe('reset', () => {
    it('should reset all state to initial values', () => {
      // Set up some state
      act(() => {
        useGameStore.getState().setConnected(true);
        useGameStore.getState().setPlayer('player_1', 'Test');
        useGameStore.getState().setRoom({
          code: 'ABC123',
          hostId: 'player_1',
          players: [],
          maxPlayers: 10,
          gameMode: 'basic',
          gameState: null,
          createdAt: new Date(),
        });
        useGameStore.getState().setGameState({
          roomCode: 'ABC123',
          players: [],
          myPocketCards: [],
          communityCards: [],
          availableChips: [],
          currentRound: 'pre_flop',
          currentHeist: 1,
          vaultsOpened: 0,
          alarmsTriggered: 0,
          showdownOrder: [],
          currentRevealIndex: 0,
          showdownResults: [],
          gameMode: 'basic',
          status: 'in_progress',
        });
      });

      // Reset
      act(() => {
        useGameStore.getState().reset();
      });

      const state = useGameStore.getState();
      expect(state.playerId).toBeNull();
      expect(state.playerName).toBeNull();
      expect(state.room).toBeNull();
      expect(state.gameState).toBeNull();
      // Note: isConnected is not reset by reset() - it's connection-based
    });
  });
});
