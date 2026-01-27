import { render, screen, fireEvent } from '@testing-library/react';
import { Showdown } from './Showdown';
import { ShowdownResult, Card as CardType } from '@/types';

describe('Showdown', () => {
  const mockCommunityCards: CardType[] = [
    { suit: 'hearts', value: 10, id: 'h10' },
    { suit: 'diamonds', value: 11, id: 'd11' },
    { suit: 'clubs', value: 12, id: 'c12' },
    { suit: 'spades', value: 13, id: 's13' },
    { suit: 'hearts', value: 14, id: 'h14' },
  ];

  const mockRevealedPocketCards = new Map<string, CardType[]>([
    ['player_1', [
      { suit: 'hearts', value: 2, id: 'h2' },
      { suit: 'spades', value: 3, id: 's3' },
    ]],
  ]);

  const mockResults: ShowdownResult[] = [
    {
      playerId: 'player_1',
      playerName: 'Player1',
      hand: { rank: 'straight', rankName: 'Straight', cards: [], description: '10 high straight', score: 500 },
      chipStars: 1,
      isCorrect: true,
    },
  ];

  const defaultProps = {
    results: [],
    showdownOrder: ['player_1', 'player_2', 'player_3'],
    currentRevealIndex: 0,
    myPlayerId: 'player_1',
    communityCards: mockCommunityCards,
    onReveal: jest.fn(),
    revealedPocketCards: new Map(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should display SHOWDOWN heading', () => {
      render(<Showdown {...defaultProps} />);

      expect(screen.getByText('SHOWDOWN')).toBeInTheDocument();
    });

    it('should display community cards', () => {
      render(<Showdown {...defaultProps} />);

      // Check for card values in community cards
      expect(screen.getAllByText('10').length).toBeGreaterThan(0);
      expect(screen.getAllByText('J').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Q').length).toBeGreaterThan(0);
      expect(screen.getAllByText('K').length).toBeGreaterThan(0);
      expect(screen.getAllByText('A').length).toBeGreaterThan(0);
    });
  });

  describe('reveal button', () => {
    it('should show Reveal Hand button when it is player turn', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_1"
        />
      );

      expect(screen.getByRole('button', { name: /reveal hand/i })).toBeInTheDocument();
    });

    it('should not show Reveal Hand button when it is not player turn', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_2"
        />
      );

      expect(screen.queryByRole('button', { name: /reveal hand/i })).not.toBeInTheDocument();
    });

    it('should show "Your Turn!" message when it is player turn', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_1"
        />
      );

      expect(screen.getByText(/your turn/i)).toBeInTheDocument();
    });

    it('should call onReveal when Reveal Hand button is clicked', () => {
      const onReveal = jest.fn();
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_1"
          onReveal={onReveal}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /reveal hand/i }));
      expect(onReveal).toHaveBeenCalledTimes(1);
    });

    it('should not show Reveal Hand button when all players have revealed', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={2}
          myPlayerId="player_1"
          results={[
            { ...mockResults[0] },
            { ...mockResults[0], playerId: 'player_2', playerName: 'Player2' },
          ]}
        />
      );

      expect(screen.queryByRole('button', { name: /reveal hand/i })).not.toBeInTheDocument();
    });
  });

  describe('waiting message', () => {
    it('should show waiting message when it is not player turn', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_2"
        />
      );

      expect(screen.getByText(/waiting for next player/i)).toBeInTheDocument();
    });

    it('should not show waiting message when it is player turn', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          currentRevealIndex={0}
          myPlayerId="player_1"
        />
      );

      expect(screen.queryByText(/waiting for next player/i)).not.toBeInTheDocument();
    });
  });

  describe('results display', () => {
    it('should display results for revealed players', () => {
      render(
        <Showdown
          {...defaultProps}
          results={mockResults}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.getByText('Player1')).toBeInTheDocument();
      expect(screen.getByText('Straight')).toBeInTheDocument();
    });

    it('should display chip stars for each result', () => {
      render(
        <Showdown
          {...defaultProps}
          results={mockResults}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      // The chip star value should be displayed
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('should show valid claim text for correct reveals', () => {
      render(
        <Showdown
          {...defaultProps}
          results={[{ ...mockResults[0], isCorrect: true }]}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.getByText(/valid claim/i)).toBeInTheDocument();
    });

    it('should show invalid claim text for incorrect reveals', () => {
      render(
        <Showdown
          {...defaultProps}
          results={[{ ...mockResults[0], isCorrect: false }]}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.getByText(/invalid claim/i)).toBeInTheDocument();
    });

    it('should display pocket cards when revealed', () => {
      render(
        <Showdown
          {...defaultProps}
          results={mockResults}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      // Pocket cards should show their values (appear multiple times due to card design)
      expect(screen.getAllByText('2').length).toBeGreaterThan(0); // From h2
      expect(screen.getAllByText('3').length).toBeGreaterThan(0); // From s3
    });
  });

  describe('expedition outcome', () => {
    const allCorrectResults: ShowdownResult[] = [
      { ...mockResults[0], playerId: 'player_1', isCorrect: true },
      { ...mockResults[0], playerId: 'player_2', playerName: 'Player2', isCorrect: true },
    ];

    const someIncorrectResults: ShowdownResult[] = [
      { ...mockResults[0], playerId: 'player_1', isCorrect: true },
      { ...mockResults[0], playerId: 'player_2', playerName: 'Player2', isCorrect: false },
    ];

    it('should show TREASURE FOUND when all reveals are correct', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          results={allCorrectResults}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.getByText(/treasure found/i)).toBeInTheDocument();
    });

    it('should show TRAP TRIGGERED when any reveal is incorrect', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2']}
          results={someIncorrectResults}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.getByText(/trap triggered/i)).toBeInTheDocument();
    });

    it('should not show outcome message when showdown is not complete', () => {
      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2', 'player_3']}
          results={mockResults}
          currentRevealIndex={1}
          revealedPocketCards={mockRevealedPocketCards}
        />
      );

      expect(screen.queryByText(/treasure found/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/trap triggered/i)).not.toBeInTheDocument();
    });
  });

  describe('multiple results', () => {
    it('should display all results in order', () => {
      const multipleResults: ShowdownResult[] = [
        { ...mockResults[0], playerId: 'player_1', playerName: 'Alice', chipStars: 1 },
        { ...mockResults[0], playerId: 'player_2', playerName: 'Bob', chipStars: 2 },
        { ...mockResults[0], playerId: 'player_3', playerName: 'Charlie', chipStars: 3 },
      ];

      render(
        <Showdown
          {...defaultProps}
          showdownOrder={['player_1', 'player_2', 'player_3']}
          results={multipleResults}
        />
      );

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });
  });
});
