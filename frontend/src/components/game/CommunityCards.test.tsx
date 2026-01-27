import { render, screen } from '@testing-library/react';
import { CommunityCards } from './CommunityCards';
import { Card as CardType } from '@/types';

describe('CommunityCards', () => {
  const mockCards: CardType[] = [
    { id: 'h10', suit: 'hearts', value: 10 },
    { id: 's14', suit: 'spades', value: 14 },
    { id: 'c7', suit: 'clubs', value: 7 },
  ];

  it('should render cards', () => {
    render(<CommunityCards cards={mockCards} />);

    // Card shows value twice (top and bottom)
    expect(screen.getAllByText('10')).toHaveLength(2);
    expect(screen.getAllByText('A')).toHaveLength(2);
    expect(screen.getAllByText('7')).toHaveLength(2);
  });

  it('should render placeholder slots for missing cards', () => {
    const { container } = render(<CommunityCards cards={mockCards} />);

    // 3 cards + 2 placeholders = 5 total
    const placeholders = container.querySelectorAll('.border-dashed');
    expect(placeholders).toHaveLength(2);
  });

  it('should respect maxCards prop', () => {
    const { container } = render(<CommunityCards cards={mockCards} maxCards={3} />);

    // 3 cards + 0 placeholders
    const placeholders = container.querySelectorAll('.border-dashed');
    expect(placeholders).toHaveLength(0);
  });

  it('should render all placeholders when no cards', () => {
    const { container } = render(<CommunityCards cards={[]} />);

    const placeholders = container.querySelectorAll('.border-dashed');
    expect(placeholders).toHaveLength(5);
  });
});
