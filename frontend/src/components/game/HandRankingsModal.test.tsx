import { render, screen, fireEvent } from '@testing-library/react';
import { HandRankingsModal } from './HandRankingsModal';

describe('HandRankingsModal', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render nothing when not open', () => {
    const { container } = render(
      <HandRankingsModal isOpen={false} onClose={mockOnClose} />
    );

    expect(container.firstChild).toBeNull();
  });

  it('should render modal when open', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    expect(screen.getByText('Poker Hand Rankings')).toBeInTheDocument();
  });

  it('should display ranking explanation', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    expect(screen.getByText(/From weakest \(1\) to strongest \(10\):/)).toBeInTheDocument();
  });

  it('should display all hand rankings', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    // Check for some key hands
    expect(screen.getByText('High Card')).toBeInTheDocument();
    expect(screen.getByText('Pair')).toBeInTheDocument();
    expect(screen.getByText('Two Pair')).toBeInTheDocument();
    expect(screen.getByText('Flush')).toBeInTheDocument();
    expect(screen.getByText('Full House')).toBeInTheDocument();
    expect(screen.getByText('Royal Flush')).toBeInTheDocument();
  });

  it('should call onClose when X button is clicked', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when "Got it!" button is clicked', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    const gotItButton = screen.getByText('Got it!');
    fireEvent.click(gotItButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should display rank numbers for each hand', () => {
    render(<HandRankingsModal isOpen={true} onClose={mockOnClose} />);

    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#10')).toBeInTheDocument();
  });
});
