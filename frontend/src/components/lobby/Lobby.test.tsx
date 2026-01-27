import { render, screen, fireEvent } from '@testing-library/react';
import { Lobby } from './Lobby';
import { useGameStore } from '@/stores/gameStore';
import { Room, Player } from '@/types';

// Mock the socket
const mockEmit = jest.fn();
jest.mock('@/lib/socket', () => ({
  getSocket: () => ({
    emit: mockEmit,
  }),
}));

// Helper to set up store state
function setupStoreState(room: Room | null, playerId: string | null) {
  useGameStore.setState({
    room,
    playerId,
    playerName: playerId ? 'TestPlayer' : null,
  });
}

describe('Lobby', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useGameStore.getState().reset();
  });

  describe('loading state', () => {
    it('should show loading when room is null', () => {
      setupStoreState(null, null);
      render(<Lobby />);

      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });
  });

  describe('room display', () => {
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

    it('should display room code', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText(/room:/i)).toBeInTheDocument();
      expect(screen.getByText(/ABC123/)).toBeInTheDocument();
    });

    it('should display player count', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText(/2\/10/)).toBeInTheDocument();
    });

    it('should display all players', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText('Host')).toBeInTheDocument();
      expect(screen.getByText('Player2')).toBeInTheDocument();
    });

    it('should indicate the current player with (You)', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText('(You)')).toBeInTheDocument();
    });

    it('should show host star next to host name', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      // The star character ★ should be displayed
      expect(screen.getByText('★')).toBeInTheDocument();
    });

    it('should show connection status for players', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      const connectedElements = screen.getAllByText('Connected');
      expect(connectedElements).toHaveLength(2);
    });

    it('should show disconnected status for disconnected players', () => {
      const roomWithDisconnected: Room = {
        ...mockRoom,
        players: [
          ...mockRoom.players,
          { id: 'player_3', name: 'Player3', isHost: false, isConnected: false, pocketCards: [], chips: [], isReady: false },
        ],
      };
      setupStoreState(roomWithDisconnected, 'player_1');
      render(<Lobby />);

      expect(screen.getByText('Disconnected')).toBeInTheDocument();
    });

    it('should display empty slots', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      // 10 max players - 2 current = 8 empty slots
      const emptySlots = screen.getAllByText('Empty slot');
      expect(emptySlots).toHaveLength(8);
    });
  });

  describe('host controls', () => {
    const createRoom = (playerCount: number): Room => ({
      code: 'ABC123',
      hostId: 'player_1',
      players: Array(playerCount).fill(null).map((_, i) => ({
        id: `player_${i + 1}`,
        name: `Player${i + 1}`,
        isHost: i === 0,
        isConnected: true,
        pocketCards: [],
        chips: [],
        isReady: false,
      })),
      maxPlayers: 10,
      gameMode: 'basic',
      gameState: null,
      createdAt: new Date(),
    });

    it('should show Start Game button only to host', () => {
      setupStoreState(createRoom(3), 'player_1');
      render(<Lobby />);

      expect(screen.getByRole('button', { name: /start game/i })).toBeInTheDocument();
    });

    it('should not show Start Game button to non-host', () => {
      setupStoreState(createRoom(3), 'player_2');
      render(<Lobby />);

      expect(screen.queryByRole('button', { name: /start game/i })).not.toBeInTheDocument();
    });

    it('should disable Start Game button with fewer than 2 players', () => {
      setupStoreState(createRoom(1), 'player_1');
      render(<Lobby />);

      const button = screen.getByRole('button', { name: /need 1 more/i });
      expect(button).toBeDisabled();
    });

    it('should enable Start Game button with 2 or more players', () => {
      setupStoreState(createRoom(2), 'player_1');
      render(<Lobby />);

      const button = screen.getByRole('button', { name: /start game/i });
      expect(button).not.toBeDisabled();
    });

    it('should emit game:start when Start Game is clicked', () => {
      setupStoreState(createRoom(3), 'player_1');
      render(<Lobby />);

      fireEvent.click(screen.getByRole('button', { name: /start game/i }));
      expect(mockEmit).toHaveBeenCalledWith('game:start');
    });
  });

  describe('leave room', () => {
    const mockRoom: Room = {
      code: 'ABC123',
      hostId: 'player_1',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ],
      maxPlayers: 10,
      gameMode: 'basic',
      gameState: null,
      createdAt: new Date(),
    };

    it('should show Leave Room button', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByRole('button', { name: /leave room/i })).toBeInTheDocument();
    });

    it('should emit room:leave when Leave Room is clicked', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      fireEvent.click(screen.getByRole('button', { name: /leave room/i }));
      expect(mockEmit).toHaveBeenCalledWith('room:leave');
    });
  });

  describe('copy code', () => {
    const mockRoom: Room = {
      code: 'ABC123',
      hostId: 'player_1',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ],
      maxPlayers: 10,
      gameMode: 'basic',
      gameState: null,
      createdAt: new Date(),
    };

    it('should show Copy Code button', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByRole('button', { name: /copy code/i })).toBeInTheDocument();
    });

    it('should copy room code when Copy Code is clicked', () => {
      // Mock clipboard API
      const mockWriteText = jest.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: mockWriteText,
        },
      });

      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      fireEvent.click(screen.getByRole('button', { name: /copy code/i }));
      expect(mockWriteText).toHaveBeenCalledWith('ABC123');
    });

    it('should use fallback copy when clipboard API fails', async () => {
      // Mock clipboard API to reject
      const mockWriteText = jest.fn().mockRejectedValue(new Error('clipboard failed'));
      Object.assign(navigator, {
        clipboard: {
          writeText: mockWriteText,
        },
      });

      const mockExecCommand = jest.fn();
      document.execCommand = mockExecCommand;

      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      fireEvent.click(screen.getByRole('button', { name: /copy code/i }));

      // Wait for async rejection to trigger fallback
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockExecCommand).toHaveBeenCalledWith('copy');
    });

    it('should use fallback copy when clipboard API unavailable', () => {
      // Remove clipboard API
      Object.assign(navigator, {
        clipboard: undefined,
      });

      const mockExecCommand = jest.fn();
      document.execCommand = mockExecCommand;

      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      fireEvent.click(screen.getByRole('button', { name: /copy code/i }));

      expect(mockExecCommand).toHaveBeenCalledWith('copy');
    });
  });

  describe('info text', () => {
    const mockRoom: Room = {
      code: 'ABC123',
      hostId: 'player_1',
      players: [
        { id: 'player_1', name: 'Host', isHost: true, isConnected: true, pocketCards: [], chips: [], isReady: false },
      ],
      maxPlayers: 10,
      gameMode: 'basic',
      gameState: null,
      createdAt: new Date(),
    };

    it('should display share code instruction', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText(/share the room code/i)).toBeInTheDocument();
    });

    it('should display minimum player requirement', () => {
      setupStoreState(mockRoom, 'player_1');
      render(<Lobby />);

      expect(screen.getByText(/minimum 2 players/i)).toBeInTheDocument();
    });
  });
});
