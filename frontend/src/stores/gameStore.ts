import { create } from 'zustand';
import { ClientGameState, Player, Room, Chip, ShowdownResult, Card } from '@/types';

interface GameStore {
  // Connection state
  isConnected: boolean;
  setConnected: (connected: boolean) => void;

  // Player state
  playerId: string | null;
  playerName: string | null;
  setPlayer: (id: string, name: string) => void;

  // Room state
  room: Room | null;
  setRoom: (room: Room | null) => void;
  updatePlayers: (players: Player[]) => void;

  // Game state
  gameState: ClientGameState | null;
  setGameState: (state: ClientGameState | null) => void;

  // Chip updates
  updateChips: (availableChips: Chip[], playerChips: { id: string; chips: Chip[] }[]) => void;

  // Showdown
  addShowdownResult: (result: ShowdownResult) => void;
  revealPlayerCards: (playerId: string, cards: Card[], hand: any) => void;

  // Reset
  reset: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),

  playerId: null,
  playerName: null,
  setPlayer: (id, name) => set({ playerId: id, playerName: name }),

  room: null,
  setRoom: (room) => set({ room }),
  updatePlayers: (players) => set((state) => ({
    room: state.room ? { ...state.room, players } : null,
  })),

  gameState: null,
  setGameState: (gameState) => set({ gameState }),

  updateChips: (availableChips, playerChips) => set((state) => {
    if (!state.gameState) return {};

    const updatedPlayers = state.gameState.players.map(p => {
      const update = playerChips.find(pc => pc.id === p.id);
      return update ? { ...p, chips: update.chips } : p;
    });

    return {
      gameState: {
        ...state.gameState,
        availableChips,
        players: updatedPlayers,
      },
    };
  }),

  addShowdownResult: (result) => set((state) => {
    if (!state.gameState) return {};
    return {
      gameState: {
        ...state.gameState,
        showdownResults: [...state.gameState.showdownResults, result],
        currentRevealIndex: state.gameState.currentRevealIndex + 1,
      },
    };
  }),

  revealPlayerCards: (playerId, cards, hand) => set((state) => {
    if (!state.gameState) return {};
    return {
      gameState: {
        ...state.gameState,
        players: state.gameState.players.map(p =>
          p.id === playerId ? { ...p, revealedHand: hand } : p
        ),
      },
    };
  }),

  reset: () => set({
    playerId: null,
    playerName: null,
    room: null,
    gameState: null,
  }),
}));
