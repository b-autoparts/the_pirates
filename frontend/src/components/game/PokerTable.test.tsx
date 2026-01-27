import { render, screen } from '@testing-library/react';
import { PokerTable, PokerTableFixed } from './PokerTable';

describe('PokerTable', () => {
  const mockPlayers = [
    { id: 'player1', element: <div data-testid="player1">Player 1</div> },
    { id: 'player2', element: <div data-testid="player2">Player 2</div> },
    { id: 'player3', element: <div data-testid="player3">Player 3</div> },
  ];

  const mockCenterContent = <div data-testid="center">Center Content</div>;

  it('should render center content', () => {
    render(
      <PokerTable
        players={mockPlayers}
        centerContent={mockCenterContent}
        currentPlayerId="player1"
      />
    );

    expect(screen.getByTestId('center')).toBeInTheDocument();
  });

  it('should render other players but not current player', () => {
    render(
      <PokerTable
        players={mockPlayers}
        centerContent={mockCenterContent}
        currentPlayerId="player1"
      />
    );

    // Current player should not be shown in the table
    expect(screen.queryByTestId('player1')).not.toBeInTheDocument();
    // Other players should be shown
    expect(screen.getByTestId('player2')).toBeInTheDocument();
    expect(screen.getByTestId('player3')).toBeInTheDocument();
  });

  it('should position players around the table', () => {
    const { container } = render(
      <PokerTable
        players={mockPlayers}
        centerContent={mockCenterContent}
        currentPlayerId="player1"
      />
    );

    // Players should have absolute positioning
    const playerElements = container.querySelectorAll('.absolute.transform');
    expect(playerElements.length).toBeGreaterThan(0);
  });
});

describe('PokerTableFixed', () => {
  const mockCenterContent = <div data-testid="center">Center Content</div>;

  const createPlayers = (count: number) => {
    return Array(count).fill(null).map((_, i) => ({
      id: `player${i}`,
      element: <div data-testid={`player${i}`}>Player {i}</div>,
    }));
  };

  it('should render center content', () => {
    const players = createPlayers(3);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    expect(screen.getByTestId('center')).toBeInTheDocument();
  });

  it('should exclude current player from table', () => {
    const players = createPlayers(3);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    expect(screen.queryByTestId('player0')).not.toBeInTheDocument();
    expect(screen.getByTestId('player1')).toBeInTheDocument();
    expect(screen.getByTestId('player2')).toBeInTheDocument();
  });

  it('should handle 1 other player', () => {
    const players = createPlayers(2);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    expect(screen.getByTestId('player1')).toBeInTheDocument();
  });

  it('should handle 2 other players', () => {
    const players = createPlayers(3);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    expect(screen.getByTestId('player1')).toBeInTheDocument();
    expect(screen.getByTestId('player2')).toBeInTheDocument();
  });

  it('should handle 3 other players', () => {
    const players = createPlayers(4);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    expect(screen.getByTestId('player1')).toBeInTheDocument();
    expect(screen.getByTestId('player2')).toBeInTheDocument();
    expect(screen.getByTestId('player3')).toBeInTheDocument();
  });

  it('should handle 4 other players', () => {
    const players = createPlayers(5);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    [1, 2, 3, 4].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should handle 5 other players', () => {
    const players = createPlayers(6);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    [1, 2, 3, 4, 5].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should handle 6 other players', () => {
    const players = createPlayers(7);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    [1, 2, 3, 4, 5, 6].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should handle 7 other players', () => {
    const players = createPlayers(8);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    [1, 2, 3, 4, 5, 6, 7].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should handle 8 other players', () => {
    const players = createPlayers(9);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    [1, 2, 3, 4, 5, 6, 7, 8].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should handle 9+ other players (default case)', () => {
    const players = createPlayers(11);
    render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    // Should have 10 other players visible (plus default fallback positions)
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(i => {
      expect(screen.getByTestId(`player${i}`)).toBeInTheDocument();
    });
  });

  it('should apply correct positioning styles', () => {
    const players = createPlayers(3);
    const { container } = render(
      <PokerTableFixed
        players={players}
        centerContent={mockCenterContent}
        currentPlayerId="player0"
      />
    );

    // Check that player elements have positioning styles
    const playerWrappers = container.querySelectorAll('.absolute.transform');
    expect(playerWrappers.length).toBeGreaterThan(0);

    // Each positioned element should have style attribute with left and top
    playerWrappers.forEach(wrapper => {
      const style = wrapper.getAttribute('style');
      expect(style).toContain('left:');
      expect(style).toContain('top:');
    });
  });
});
