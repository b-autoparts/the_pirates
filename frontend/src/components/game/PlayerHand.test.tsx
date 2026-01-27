import { render, screen } from '@testing-library/react';
import { PlayerHand } from './PlayerHand';
import { Card as CardType, Chip as ChipType } from '@/types';

describe('PlayerHand', () => {
  const mockCards: CardType[] = [
    { id: 'h10', suit: 'hearts', value: 10 },
    { id: 's14', suit: 'spades', value: 14 },
  ];

  const mockChips: ChipType[] = [
    { id: 'chip1', color: 'white', stars: 1, ownerId: 'player1', locked: false },
    { id: 'chip2', color: 'red', stars: 3, ownerId: 'player1', locked: false },
  ];

  it('should render player name', () => {
    render(<PlayerHand cards={mockCards} chips={mockChips} playerName="TestPlayer" />);

    expect(screen.getByText('TestPlayer')).toBeInTheDocument();
  });

  it('should render cards', () => {
    render(<PlayerHand cards={mockCards} chips={mockChips} playerName="TestPlayer" />);

    // Card shows value twice (top and bottom)
    expect(screen.getAllByText('10')).toHaveLength(2);
    expect(screen.getAllByText('A')).toHaveLength(2);
  });

  it('should show "(You)" indicator for current player', () => {
    render(
      <PlayerHand
        cards={mockCards}
        chips={mockChips}
        playerName="TestPlayer"
        isCurrentPlayer
      />
    );

    expect(screen.getByText(/\(You\)/)).toBeInTheDocument();
  });

  it('should not show "(You)" for other players', () => {
    render(
      <PlayerHand
        cards={mockCards}
        chips={mockChips}
        playerName="TestPlayer"
        isCurrentPlayer={false}
      />
    );

    expect(screen.queryByText(/\(You\)/)).not.toBeInTheDocument();
  });

  it('should apply current player styling', () => {
    const { container } = render(
      <PlayerHand
        cards={mockCards}
        chips={mockChips}
        playerName="TestPlayer"
        isCurrentPlayer
      />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('bg-green-900/50');
    expect(wrapper.className).toContain('border-green-500');
  });

  it('should apply regular styling for other players', () => {
    const { container } = render(
      <PlayerHand
        cards={mockCards}
        chips={mockChips}
        playerName="TestPlayer"
        isCurrentPlayer={false}
      />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('bg-gray-800/50');
    expect(wrapper.className).not.toContain('bg-green-900/50');
  });
});
