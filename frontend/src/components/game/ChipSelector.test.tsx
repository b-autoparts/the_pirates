import { render, screen, fireEvent } from '@testing-library/react';
import { ChipSelector } from './ChipSelector';
import { Chip as ChipType } from '@/types';

describe('ChipSelector', () => {
  const mockAvailableChips: ChipType[] = [
    { id: 'white_1', color: 'white', stars: 1, ownerId: null, locked: false },
    { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
    { id: 'white_3', color: 'white', stars: 3, ownerId: null, locked: false },
    { id: 'yellow_1', color: 'yellow', stars: 1, ownerId: null, locked: false },
    { id: 'yellow_2', color: 'yellow', stars: 2, ownerId: null, locked: false },
  ];

  const mockOnTakeChip = jest.fn();
  const mockOnReturnChip = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should display the current color name', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/select white chip/i)).toBeInTheDocument();
    });

    it('should only show chips of the current color', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      // Should show 3 white chips
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('should sort chips by star count', () => {
      const unsortedChips: ChipType[] = [
        { id: 'white_3', color: 'white', stars: 3, ownerId: null, locked: false },
        { id: 'white_1', color: 'white', stars: 1, ownerId: null, locked: false },
        { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
      ];

      const { container } = render(
        <ChipSelector
          availableChips={unsortedChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      const buttons = container.querySelectorAll('button');
      expect(buttons[0]).toHaveTextContent('1');
      expect(buttons[1]).toHaveTextContent('2');
      expect(buttons[2]).toHaveTextContent('3');
    });

    it('should show "All chips taken" when no chips of current color', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="orange"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/all chips taken/i)).toBeInTheDocument();
    });
  });

  describe('color variations', () => {
    it('should display White for white chips', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/select white chip/i)).toBeInTheDocument();
    });

    it('should display Yellow for yellow chips', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="yellow"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/select yellow chip/i)).toBeInTheDocument();
    });

    it('should display Orange for orange chips', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="orange"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/select orange chip/i)).toBeInTheDocument();
    });

    it('should display Red for red chips', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="red"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/select red chip/i)).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('should call onTakeChip when a chip is clicked', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      fireEvent.click(screen.getByText('2'));
      expect(mockOnTakeChip).toHaveBeenCalledTimes(1);
      // First arg is chipId, second is optional grabEvent with position data
      expect(mockOnTakeChip.mock.calls[0][0]).toBe('white_2');
    });

    it('should disable all chips when player already has a chip of current color', () => {
      const myChip: ChipType = { id: 'white_1', color: 'white', stars: 1, ownerId: 'me', locked: false };

      render(
        <ChipSelector
          availableChips={[
            { id: 'white_2', color: 'white', stars: 2, ownerId: null, locked: false },
            { id: 'white_3', color: 'white', stars: 3, ownerId: null, locked: false },
          ]}
          currentColor="white"
          myChip={myChip}
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    it('should disable chips when disabled prop is true', () => {
      render(
        <ChipSelector
          availableChips={mockAvailableChips}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
          disabled
        />
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    it('should not show "All chips taken" when player has a chip', () => {
      const myChip: ChipType = { id: 'white_1', color: 'white', stars: 1, ownerId: 'me', locked: false };

      render(
        <ChipSelector
          availableChips={[]}
          currentColor="white"
          myChip={myChip}
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.queryByText(/all chips taken/i)).not.toBeInTheDocument();
    });
  });

  describe('no available chips', () => {
    it('should show message when all chips are taken and player has none', () => {
      render(
        <ChipSelector
          availableChips={[]}
          currentColor="white"
          onTakeChip={mockOnTakeChip}
          onReturnChip={mockOnReturnChip}
        />
      );

      expect(screen.getByText(/all chips taken/i)).toBeInTheDocument();
    });
  });
});
