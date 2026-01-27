import { render, screen, fireEvent } from '@testing-library/react';
import { OtherPlayer } from './OtherPlayer';
import { PublicPlayer, Card as CardType, Chip as ChipType } from '@/types';

describe('OtherPlayer', () => {
  const mockPlayer: PublicPlayer = {
    id: 'player1',
    name: 'TestPlayer',
    isHost: false,
    isConnected: true,
    chips: [
      { id: 'chip1', color: 'white', stars: 2, ownerId: 'player1', locked: false },
    ],
    cardCount: 2,
    hasCards: true,
  };

  it('should render player name', () => {
    render(<OtherPlayer player={mockPlayer} />);

    expect(screen.getByText('TestPlayer')).toBeInTheDocument();
  });

  it('should show host indicator when player is host', () => {
    const hostPlayer = { ...mockPlayer, isHost: true };
    render(<OtherPlayer player={hostPlayer} />);

    expect(screen.getByText('★')).toBeInTheDocument();
  });

  it('should not show host indicator when player is not host', () => {
    render(<OtherPlayer player={mockPlayer} />);

    expect(screen.queryByText('★')).not.toBeInTheDocument();
  });

  it('should show disconnected indicator when player is not connected', () => {
    const disconnectedPlayer = { ...mockPlayer, isConnected: false };
    render(<OtherPlayer player={disconnectedPlayer} />);

    expect(screen.getByText('(DC)')).toBeInTheDocument();
  });

  it('should apply opacity when player is disconnected', () => {
    const disconnectedPlayer = { ...mockPlayer, isConnected: false };
    const { container } = render(<OtherPlayer player={disconnectedPlayer} />);

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('opacity-50');
  });

  it('should render face-down cards when no revealed cards', () => {
    const { container } = render(<OtherPlayer player={mockPlayer} />);

    // Should have 2 face-down cards (based on cardCount)
    // Face-down cards have blue gradient background
    const cards = container.querySelectorAll('.from-blue-800');
    expect(cards).toHaveLength(2);
  });

  it('should render revealed cards when provided', () => {
    const revealedCards: CardType[] = [
      { id: 'h10', suit: 'hearts', value: 10 },
      { id: 's14', suit: 'spades', value: 14 },
    ];

    render(<OtherPlayer player={mockPlayer} revealedCards={revealedCards} />);

    // Card shows value twice (top and bottom)
    expect(screen.getAllByText('10')).toHaveLength(2);
    expect(screen.getAllByText('A')).toHaveLength(2);
  });

  it('should render revealed hand description when available', () => {
    const playerWithHand = {
      ...mockPlayer,
      revealedHand: {
        rank: 1,
        rankName: 'Pair',
        description: 'Pair of Aces',
        cards: [],
      },
    };

    render(<OtherPlayer player={playerWithHand} />);

    expect(screen.getByText('Pair of Aces')).toBeInTheDocument();
  });

  it('should call onChipClick when chip is clicked', () => {
    const onChipClick = jest.fn();
    const playerWithWhiteChip: PublicPlayer = {
      ...mockPlayer,
      chips: [
        { id: 'chip1', color: 'white', stars: 2, ownerId: 'player1', locked: false },
      ],
    };

    render(
      <OtherPlayer
        player={playerWithWhiteChip}
        onChipClick={onChipClick}
        clickableChipColor="white"
      />
    );

    // Find and click the chip
    const chipButton = screen.getByRole('button');
    fireEvent.click(chipButton);

    expect(onChipClick).toHaveBeenCalled();
  });
});
