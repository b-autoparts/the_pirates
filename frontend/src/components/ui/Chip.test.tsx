import { render, screen, fireEvent } from '@testing-library/react';
import { Chip, ChipStack } from './Chip';
import { Chip as ChipType } from '@/types';

describe('Chip', () => {
  const mockChip: ChipType = {
    id: 'white_1',
    color: 'white',
    stars: 3,
    ownerId: null,
    locked: false,
  };

  describe('rendering', () => {
    it('should display the star count', () => {
      render(<Chip chip={mockChip} />);
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('should render as a button', () => {
      render(<Chip chip={mockChip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('should call onClick when clicked', () => {
      const handleClick = jest.fn();
      render(<Chip chip={mockChip} onClick={handleClick} />);

      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick when disabled', () => {
      const handleClick = jest.fn();
      render(<Chip chip={mockChip} onClick={handleClick} disabled />);

      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('should not call onClick when locked', () => {
      const handleClick = jest.fn();
      const lockedChip: ChipType = { ...mockChip, locked: true };
      render(<Chip chip={lockedChip} onClick={handleClick} />);

      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('disabled state', () => {
    it('should be disabled when disabled prop is true', () => {
      render(<Chip chip={mockChip} disabled />);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('should be disabled when chip is locked', () => {
      const lockedChip: ChipType = { ...mockChip, locked: true };
      render(<Chip chip={lockedChip} />);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('should not be disabled by default', () => {
      render(<Chip chip={mockChip} />);
      expect(screen.getByRole('button')).not.toBeDisabled();
    });
  });

  describe('chip colors', () => {
    it('should render white chip', () => {
      const chip: ChipType = { ...mockChip, color: 'white' };
      render(<Chip chip={chip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should render yellow chip', () => {
      const chip: ChipType = { ...mockChip, color: 'yellow' };
      render(<Chip chip={chip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should render orange chip', () => {
      const chip: ChipType = { ...mockChip, color: 'orange' };
      render(<Chip chip={chip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should render red chip', () => {
      const chip: ChipType = { ...mockChip, color: 'red' };
      render(<Chip chip={chip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });

  describe('sizes', () => {
    it('should render small size', () => {
      render(<Chip chip={mockChip} size="sm" />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should render medium size by default', () => {
      render(<Chip chip={mockChip} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should render large size', () => {
      render(<Chip chip={mockChip} size="lg" />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });
});

describe('ChipStack', () => {
  const mockChips: ChipType[] = [
    { id: 'red_2', color: 'red', stars: 2, ownerId: 'player_1', locked: false },
    { id: 'white_1', color: 'white', stars: 1, ownerId: 'player_1', locked: false },
    { id: 'yellow_3', color: 'yellow', stars: 3, ownerId: 'player_1', locked: false },
    { id: 'orange_4', color: 'orange', stars: 4, ownerId: 'player_1', locked: false },
  ];

  describe('rendering', () => {
    it('should render all chips', () => {
      render(<ChipStack chips={mockChips} />);

      // Check all star values are displayed
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('should sort chips by color order (white, yellow, orange, red)', () => {
      const { container } = render(<ChipStack chips={mockChips} />);
      const buttons = container.querySelectorAll('button');

      // First should be white (1), last should be red (2)
      expect(buttons[0]).toHaveTextContent('1'); // white
      expect(buttons[1]).toHaveTextContent('3'); // yellow
      expect(buttons[2]).toHaveTextContent('4'); // orange
      expect(buttons[3]).toHaveTextContent('2'); // red
    });

    it('should render empty when no chips', () => {
      const { container } = render(<ChipStack chips={[]} />);
      expect(container.querySelectorAll('button')).toHaveLength(0);
    });
  });

  describe('interactions', () => {
    it('should call onChipClick with the chip when clicked', () => {
      const handleChipClick = jest.fn();
      render(<ChipStack chips={mockChips} onChipClick={handleChipClick} />);

      // Click the first chip (white with star 1)
      fireEvent.click(screen.getByText('1'));
      // First arg should be the chip, second is optional grabInfo
      expect(handleChipClick).toHaveBeenCalledTimes(1);
      expect(handleChipClick.mock.calls[0][0]).toEqual(mockChips[1]); // white_1 chip
    });

    it('should only make clickable the chips matching clickableColor', () => {
      const handleChipClick = jest.fn();
      render(
        <ChipStack
          chips={mockChips}
          onChipClick={handleChipClick}
          clickableColor="white"
        />
      );

      // Click the white chip - should work
      fireEvent.click(screen.getByText('1'));
      expect(handleChipClick).toHaveBeenCalledTimes(1);
      expect(handleChipClick.mock.calls[0][0]).toEqual(mockChips[1]); // white_1 chip

      // Other chips should be disabled
      const yellowButton = screen.getByText('3').closest('button');
      expect(yellowButton).toBeDisabled();
    });

    it('should make all chips clickable when no clickableColor is specified', () => {
      const handleChipClick = jest.fn();
      render(<ChipStack chips={mockChips} onChipClick={handleChipClick} />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).not.toBeDisabled();
      });
    });

    it('should not make chips clickable when onChipClick is not provided', () => {
      render(<ChipStack chips={mockChips} />);

      // Without onChipClick, clicking shouldn't do anything special
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(4);
    });
  });
});
