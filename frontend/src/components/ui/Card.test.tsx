import { render, screen } from '@testing-library/react';
import { Card } from './Card';
import { Card as CardType } from '@/types';

describe('Card', () => {
  describe('face down card', () => {
    it('should render face down when faceDown is true', () => {
      const card: CardType = { suit: 'hearts', value: 14, id: 'h14' };
      const { container } = render(<Card card={card} faceDown />);

      // Face down card should not show the value
      expect(screen.queryByText('A')).not.toBeInTheDocument();
      // Should still render a card element
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should render face down when no card is provided', () => {
      const { container } = render(<Card />);

      // Should render a placeholder card
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('face up card', () => {
    it('should display the card value for an Ace', () => {
      const card: CardType = { suit: 'hearts', value: 14, id: 'h14' };
      render(<Card card={card} />);

      // Ace should show 'A' (appears twice - top and bottom)
      const aceElements = screen.getAllByText('A');
      expect(aceElements.length).toBeGreaterThan(0);
    });

    it('should display the card value for a King', () => {
      const card: CardType = { suit: 'spades', value: 13, id: 's13' };
      render(<Card card={card} />);

      const kingElements = screen.getAllByText('K');
      expect(kingElements.length).toBeGreaterThan(0);
    });

    it('should display the card value for a Queen', () => {
      const card: CardType = { suit: 'diamonds', value: 12, id: 'd12' };
      render(<Card card={card} />);

      const queenElements = screen.getAllByText('Q');
      expect(queenElements.length).toBeGreaterThan(0);
    });

    it('should display the card value for a Jack', () => {
      const card: CardType = { suit: 'clubs', value: 11, id: 'c11' };
      render(<Card card={card} />);

      const jackElements = screen.getAllByText('J');
      expect(jackElements.length).toBeGreaterThan(0);
    });

    it('should display numeric values correctly', () => {
      const card: CardType = { suit: 'hearts', value: 10, id: 'h10' };
      render(<Card card={card} />);

      const tenElements = screen.getAllByText('10');
      expect(tenElements.length).toBeGreaterThan(0);
    });

    it('should display suit symbol for hearts', () => {
      const card: CardType = { suit: 'hearts', value: 5, id: 'h5' };
      render(<Card card={card} />);

      // Suit appears multiple times (corners + center)
      const suitElements = screen.getAllByText('♥');
      expect(suitElements.length).toBeGreaterThan(0);
    });

    it('should display suit symbol for diamonds', () => {
      const card: CardType = { suit: 'diamonds', value: 5, id: 'd5' };
      render(<Card card={card} />);

      const suitElements = screen.getAllByText('♦');
      expect(suitElements.length).toBeGreaterThan(0);
    });

    it('should display suit symbol for clubs', () => {
      const card: CardType = { suit: 'clubs', value: 5, id: 'c5' };
      render(<Card card={card} />);

      const suitElements = screen.getAllByText('♣');
      expect(suitElements.length).toBeGreaterThan(0);
    });

    it('should display suit symbol for spades', () => {
      const card: CardType = { suit: 'spades', value: 5, id: 's5' };
      render(<Card card={card} />);

      const suitElements = screen.getAllByText('♠');
      expect(suitElements.length).toBeGreaterThan(0);
    });
  });

  describe('sizes', () => {
    it('should render small size', () => {
      const card: CardType = { suit: 'hearts', value: 5, id: 'h5' };
      const { container } = render(<Card card={card} size="sm" />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should render medium size by default', () => {
      const card: CardType = { suit: 'hearts', value: 5, id: 'h5' };
      const { container } = render(<Card card={card} />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should render large size', () => {
      const card: CardType = { suit: 'hearts', value: 5, id: 'h5' };
      const { container } = render(<Card card={card} size="lg" />);

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      const card: CardType = { suit: 'hearts', value: 5, id: 'h5' };
      const { container } = render(<Card card={card} className="custom-card" />);

      expect(container.firstChild).toHaveClass('custom-card');
    });
  });
});
