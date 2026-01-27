import {
  createGame,
  startHeist,
  advanceRound,
  takeChip,
  returnChip,
  allPlayersHaveChips,
  revealPlayerHand,
  checkShowdownComplete,
  startNextHeist,
  isPlayerTurnToReveal,
  toClientGameState
} from './gameEngine';
import { Player, GameState, Chip } from './types';

// Helper to create test players
function createTestPlayers(count: number): Player[] {
  return Array(count).fill(null).map((_, i) => ({
    id: `player_${i}`,
    name: `Player ${i}`,
    isHost: i === 0,
    isConnected: true,
    pocketCards: [],
    chips: [],
    isReady: false,
  }));
}

describe('gameEngine', () => {
  describe('createGame', () => {
    it('should create a game with the provided players', () => {
      const players = createTestPlayers(4);
      const game = createGame(players, 'basic', 'ROOM123');

      expect(game.players).toHaveLength(4);
      expect(game.roomCode).toBe('ROOM123');
      expect(game.gameMode).toBe('basic');
    });

    it('should initialize game state correctly', () => {
      const players = createTestPlayers(3);
      const game = createGame(players, 'advanced', 'TEST');

      expect(game.currentRound).toBe('pre_flop');
      expect(game.currentHeist).toBe(1);
      expect(game.vaultsOpened).toBe(0);
      expect(game.alarmsTriggered).toBe(0);
      expect(game.status).toBe('in_progress');
      expect(game.deck).toHaveLength(0);
      expect(game.communityCards).toHaveLength(0);
      expect(game.availableChips).toHaveLength(0);
    });

    it('should reset player cards and chips', () => {
      const players = createTestPlayers(3);
      players[0].pocketCards = [{ suit: 'hearts', value: 14, id: 'test' }];
      players[0].chips = [{ id: 'test', color: 'white', stars: 1, ownerId: 'player_0', locked: false }];

      const game = createGame(players, 'basic', 'TEST');

      expect(game.players[0].pocketCards).toHaveLength(0);
      expect(game.players[0].chips).toHaveLength(0);
    });
  });

  describe('startHeist', () => {
    it('should deal 2 pocket cards to each player', () => {
      const players = createTestPlayers(4);
      const game = createGame(players, 'basic', 'TEST');
      const started = startHeist(game);

      started.players.forEach(player => {
        expect(player.pocketCards).toHaveLength(2);
      });
    });

    it('should create white chips equal to player count', () => {
      const players = createTestPlayers(5);
      const game = createGame(players, 'basic', 'TEST');
      const started = startHeist(game);

      expect(started.availableChips).toHaveLength(5);
      started.availableChips.forEach(chip => {
        expect(chip.color).toBe('white');
      });
    });

    it('should create chips with stars from 1 to player count', () => {
      const players = createTestPlayers(4);
      const game = createGame(players, 'basic', 'TEST');
      const started = startHeist(game);

      const stars = started.availableChips.map(c => c.stars).sort((a, b) => a - b);
      expect(stars).toEqual([1, 2, 3, 4]);
    });

    it('should shuffle the deck', () => {
      const players = createTestPlayers(3);
      const game = createGame(players, 'basic', 'TEST');
      const started = startHeist(game);

      // Deck should have 52 - (3 players * 2 cards) = 46 cards
      expect(started.deck).toHaveLength(46);
    });

    it('should reset to pre_flop round', () => {
      const players = createTestPlayers(3);
      const game = createGame(players, 'basic', 'TEST');
      const started = startHeist(game);

      expect(started.currentRound).toBe('pre_flop');
      expect(started.communityCards).toHaveLength(0);
    });
  });

  describe('advanceRound', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
    });

    it('should advance from pre_flop to flop and deal 3 community cards', () => {
      const advanced = advanceRound(game);

      expect(advanced.currentRound).toBe('flop');
      expect(advanced.communityCards).toHaveLength(3);
      expect(advanced.availableChips[0].color).toBe('yellow');
    });

    it('should advance from flop to turn and deal 1 community card', () => {
      let advanced = advanceRound(game); // to flop
      advanced = advanceRound(advanced); // to turn

      expect(advanced.currentRound).toBe('turn');
      expect(advanced.communityCards).toHaveLength(4);
      expect(advanced.availableChips[0].color).toBe('orange');
    });

    it('should advance from turn to river and deal 1 community card', () => {
      let advanced = advanceRound(game);
      advanced = advanceRound(advanced);
      advanced = advanceRound(advanced);

      expect(advanced.currentRound).toBe('river');
      expect(advanced.communityCards).toHaveLength(5);
      expect(advanced.availableChips[0].color).toBe('red');
    });

    it('should advance from river to showdown', () => {
      let advanced = advanceRound(game);
      advanced = advanceRound(advanced);
      advanced = advanceRound(advanced);
      advanced = advanceRound(advanced);

      expect(advanced.currentRound).toBe('showdown');
    });

    it('should set up showdown order based on red chip stars', () => {
      let advanced = advanceRound(game);
      advanced = advanceRound(advanced);
      advanced = advanceRound(advanced);

      // Give players red chips
      advanced.players[0].chips.push({ id: 'red_3', color: 'red', stars: 3, ownerId: 'player_0', locked: false });
      advanced.players[1].chips.push({ id: 'red_1', color: 'red', stars: 1, ownerId: 'player_1', locked: false });
      advanced.players[2].chips.push({ id: 'red_2', color: 'red', stars: 2, ownerId: 'player_2', locked: false });

      advanced = advanceRound(advanced); // to showdown

      expect(advanced.showdownOrder).toEqual(['player_1', 'player_2', 'player_0']);
    });

    it('should not advance past showdown', () => {
      let advanced = game;
      for (let i = 0; i < 5; i++) {
        advanced = advanceRound(advanced);
      }

      const afterShowdown = advanceRound(advanced);
      expect(afterShowdown.currentRound).toBe('showdown');
    });
  });

  describe('takeChip', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
    });

    it('should allow a player to take an available chip', () => {
      const chipId = game.availableChips[0].id;
      const updated = takeChip(game, 'player_0', chipId);

      expect(updated.availableChips).toHaveLength(2);
      expect(updated.players[0].chips).toHaveLength(1);
      expect(updated.players[0].chips[0].id).toBe(chipId);
    });

    it('should set the owner of the taken chip', () => {
      const chipId = game.availableChips[0].id;
      const updated = takeChip(game, 'player_0', chipId);

      expect(updated.players[0].chips[0].ownerId).toBe('player_0');
    });

    it('should not allow taking a chip if player already has one of that color', () => {
      const chip1 = game.availableChips[0].id;
      const chip2 = game.availableChips[1].id;

      let updated = takeChip(game, 'player_0', chip1);
      updated = takeChip(updated, 'player_0', chip2);

      expect(updated.players[0].chips).toHaveLength(1);
      expect(updated.players[0].chips[0].id).toBe(chip1);
    });

    it('should allow taking a chip from another player', () => {
      const chipId = game.availableChips[0].id;
      let updated = takeChip(game, 'player_0', chipId);
      updated = takeChip(updated, 'player_1', chipId);

      expect(updated.players[0].chips).toHaveLength(0);
      expect(updated.players[1].chips).toHaveLength(1);
    });

    it('should not allow taking a locked chip', () => {
      game.availableChips[0].locked = true;
      const chipId = game.availableChips[0].id;
      const updated = takeChip(game, 'player_0', chipId);

      expect(updated.players[0].chips).toHaveLength(0);
    });

    it('should return unchanged game if chip does not exist', () => {
      const updated = takeChip(game, 'player_0', 'nonexistent');

      expect(updated).toEqual(game);
    });

    it('should return unchanged game if player does not exist', () => {
      const chipId = game.availableChips[0].id;
      const updated = takeChip(game, 'nonexistent', chipId);

      expect(updated).toEqual(game);
    });
  });

  describe('returnChip', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
      // Give player 0 a chip
      game = takeChip(game, 'player_0', game.availableChips[0].id);
    });

    it('should allow a player to return their chip', () => {
      const chipId = game.players[0].chips[0].id;
      const updated = returnChip(game, 'player_0', chipId);

      expect(updated.players[0].chips).toHaveLength(0);
      expect(updated.availableChips).toHaveLength(3);
    });

    it('should set the chip owner to null when returned', () => {
      const chipId = game.players[0].chips[0].id;
      const updated = returnChip(game, 'player_0', chipId);

      const returnedChip = updated.availableChips.find(c => c.id === chipId);
      expect(returnedChip?.ownerId).toBeNull();
    });

    it('should not allow returning a locked chip', () => {
      game.players[0].chips[0].locked = true;
      const chipId = game.players[0].chips[0].id;
      const updated = returnChip(game, 'player_0', chipId);

      expect(updated.players[0].chips).toHaveLength(1);
    });

    it('should not allow returning a chip the player does not have', () => {
      const updated = returnChip(game, 'player_1', game.players[0].chips[0].id);

      expect(updated.players[0].chips).toHaveLength(1);
    });

    it('should return unchanged game if player does not exist', () => {
      const chipId = game.players[0].chips[0].id;
      const updated = returnChip(game, 'nonexistent_player', chipId);

      expect(updated).toEqual(game);
    });
  });

  describe('allPlayersHaveChips', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
    });

    it('should return false when not all players have chips', () => {
      game = takeChip(game, 'player_0', game.availableChips[0].id);

      expect(allPlayersHaveChips(game)).toBe(false);
    });

    it('should return true when all players have chips of current color', () => {
      game = takeChip(game, 'player_0', game.availableChips[0].id);
      game = takeChip(game, 'player_1', game.availableChips[0].id);
      game = takeChip(game, 'player_2', game.availableChips[0].id);

      expect(allPlayersHaveChips(game)).toBe(true);
    });

    it('should return true during showdown', () => {
      game.currentRound = 'showdown';

      expect(allPlayersHaveChips(game)).toBe(true);
    });
  });

  describe('revealPlayerHand', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
      // Advance to showdown
      game = advanceRound(game); // flop
      game = advanceRound(game); // turn
      game = advanceRound(game); // river

      // Give red chips
      game.players[0].chips.push({ id: 'red_1', color: 'red', stars: 1, ownerId: 'player_0', locked: false });
      game.players[1].chips.push({ id: 'red_2', color: 'red', stars: 2, ownerId: 'player_1', locked: false });
      game.players[2].chips.push({ id: 'red_3', color: 'red', stars: 3, ownerId: 'player_2', locked: false });

      game = advanceRound(game); // showdown
    });

    it('should reveal a player hand and add to results', () => {
      const revealed = revealPlayerHand(game, 'player_0');

      expect(revealed.players[0].revealedHand).toBeDefined();
      expect(revealed.showdownResults).toHaveLength(1);
      expect(revealed.showdownResults[0].playerId).toBe('player_0');
    });

    it('should increment currentRevealIndex', () => {
      const revealed = revealPlayerHand(game, 'player_0');

      expect(revealed.currentRevealIndex).toBe(1);
    });

    it('should mark first reveal as correct', () => {
      const revealed = revealPlayerHand(game, 'player_0');

      expect(revealed.showdownResults[0].isCorrect).toBe(true);
    });

    it('should compare hands with previous reveals', () => {
      // Set fixed community cards that don't help either player
      game.communityCards = [
        { suit: 'clubs', value: 5, id: 'c5' },
        { suit: 'spades', value: 7, id: 's7' },
        { suit: 'clubs', value: 9, id: 'c9' },
        { suit: 'spades', value: 10, id: 's10' },
        { suit: 'clubs', value: 12, id: 'c12' }
      ];

      // Give player 0 a better hand (pair of aces)
      game.players[0].pocketCards = [
        { suit: 'hearts', value: 14, id: 'h14' },
        { suit: 'diamonds', value: 14, id: 'd14' }
      ];
      // Give player 1 a worse hand (high card only)
      game.players[1].pocketCards = [
        { suit: 'hearts', value: 2, id: 'h2' },
        { suit: 'diamonds', value: 3, id: 'd3' }
      ];

      let revealed = revealPlayerHand(game, 'player_0');
      revealed = revealPlayerHand(revealed, 'player_1');

      // Player 1's hand should be marked as incorrect (weaker than player 0)
      expect(revealed.showdownResults[1].isCorrect).toBe(false);
    });

    it('should return unchanged game if player does not exist', () => {
      const revealed = revealPlayerHand(game, 'nonexistent_player');

      expect(revealed).toEqual(game);
      expect(revealed.showdownResults).toHaveLength(0);
    });

    it('should use 0 stars when player has no red chip', () => {
      // Remove red chip from player_0
      game.players[0].chips = [];

      const revealed = revealPlayerHand(game, 'player_0');

      expect(revealed.showdownResults).toHaveLength(1);
      expect(revealed.showdownResults[0].chipStars).toBe(0);
    });
  });

  describe('checkShowdownComplete', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
      game = advanceRound(game);
      game = advanceRound(game);
      game = advanceRound(game);

      game.players[0].chips.push({ id: 'red_1', color: 'red', stars: 1, ownerId: 'player_0', locked: false });
      game.players[1].chips.push({ id: 'red_2', color: 'red', stars: 2, ownerId: 'player_1', locked: false });
      game.players[2].chips.push({ id: 'red_3', color: 'red', stars: 3, ownerId: 'player_2', locked: false });

      game = advanceRound(game);
    });

    it('should not change status if not all players have revealed', () => {
      game = revealPlayerHand(game, 'player_0');
      game = checkShowdownComplete(game);

      expect(game.status).toBe('in_progress');
    });

    it('should set status to heist_success if all reveals are correct', () => {
      // Make all hands equal or ascending
      game.players.forEach(p => {
        p.pocketCards = [
          { suit: 'hearts', value: 14, id: `h14_${p.id}` },
          { suit: 'diamonds', value: 13, id: `d13_${p.id}` }
        ];
      });

      game = revealPlayerHand(game, 'player_0');
      game = revealPlayerHand(game, 'player_1');
      game = revealPlayerHand(game, 'player_2');
      game = checkShowdownComplete(game);

      expect(game.vaultsOpened).toBe(1);
      expect(game.status).toBe('heist_success');
    });

    it('should set status to game_won after 3 vaults opened', () => {
      game.vaultsOpened = 2;

      game.players.forEach(p => {
        p.pocketCards = [
          { suit: 'hearts', value: 14, id: `h14_${p.id}` },
          { suit: 'diamonds', value: 13, id: `d13_${p.id}` }
        ];
      });

      game = revealPlayerHand(game, 'player_0');
      game = revealPlayerHand(game, 'player_1');
      game = revealPlayerHand(game, 'player_2');
      game = checkShowdownComplete(game);

      expect(game.vaultsOpened).toBe(3);
      expect(game.status).toBe('game_won');
    });

    it('should set status to heist_failed if any reveal is incorrect', () => {
      // Give player 0 a much better hand than player 1
      game.players[0].pocketCards = [
        { suit: 'hearts', value: 14, id: 'h14' },
        { suit: 'diamonds', value: 14, id: 'd14' }
      ];
      game.players[1].pocketCards = [
        { suit: 'hearts', value: 2, id: 'h2' },
        { suit: 'diamonds', value: 3, id: 'd3' }
      ];
      game.players[2].pocketCards = [
        { suit: 'hearts', value: 4, id: 'h4' },
        { suit: 'diamonds', value: 5, id: 'd5' }
      ];

      game = revealPlayerHand(game, 'player_0');
      game = revealPlayerHand(game, 'player_1');
      game = revealPlayerHand(game, 'player_2');
      game = checkShowdownComplete(game);

      expect(game.alarmsTriggered).toBe(1);
      expect(game.status).toBe('heist_failed');
    });

    it('should set status to game_lost after 3 alarms', () => {
      game.alarmsTriggered = 2;

      game.players[0].pocketCards = [
        { suit: 'hearts', value: 14, id: 'h14' },
        { suit: 'diamonds', value: 14, id: 'd14' }
      ];
      game.players[1].pocketCards = [
        { suit: 'hearts', value: 2, id: 'h2' },
        { suit: 'diamonds', value: 3, id: 'd3' }
      ];
      game.players[2].pocketCards = [
        { suit: 'hearts', value: 4, id: 'h4' },
        { suit: 'diamonds', value: 5, id: 'd5' }
      ];

      game = revealPlayerHand(game, 'player_0');
      game = revealPlayerHand(game, 'player_1');
      game = revealPlayerHand(game, 'player_2');
      game = checkShowdownComplete(game);

      expect(game.alarmsTriggered).toBe(3);
      expect(game.status).toBe('game_lost');
    });
  });

  describe('startNextHeist', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
    });

    it('should increment heist number', () => {
      const next = startNextHeist(game);

      expect(next.currentHeist).toBe(2);
    });

    it('should deal new cards and reset state', () => {
      const next = startNextHeist(game);

      expect(next.currentRound).toBe('pre_flop');
      expect(next.communityCards).toHaveLength(0);
      next.players.forEach(p => {
        expect(p.pocketCards).toHaveLength(2);
        expect(p.chips).toHaveLength(0);
      });
    });

    it('should not start if game is won', () => {
      game.status = 'game_won';
      const result = startNextHeist(game);

      expect(result.currentHeist).toBe(1);
    });

    it('should not start if game is lost', () => {
      game.status = 'game_lost';
      const result = startNextHeist(game);

      expect(result.currentHeist).toBe(1);
    });
  });

  describe('isPlayerTurnToReveal', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
      game = advanceRound(game);
      game = advanceRound(game);
      game = advanceRound(game);

      game.players[0].chips.push({ id: 'red_1', color: 'red', stars: 1, ownerId: 'player_0', locked: false });
      game.players[1].chips.push({ id: 'red_2', color: 'red', stars: 2, ownerId: 'player_1', locked: false });
      game.players[2].chips.push({ id: 'red_3', color: 'red', stars: 3, ownerId: 'player_2', locked: false });

      game = advanceRound(game);
    });

    it('should return true for the player whose turn it is', () => {
      expect(isPlayerTurnToReveal(game, 'player_0')).toBe(true);
    });

    it('should return false for players whose turn it is not', () => {
      expect(isPlayerTurnToReveal(game, 'player_1')).toBe(false);
      expect(isPlayerTurnToReveal(game, 'player_2')).toBe(false);
    });

    it('should return false if not in showdown', () => {
      game.currentRound = 'river';
      expect(isPlayerTurnToReveal(game, 'player_0')).toBe(false);
    });

    it('should return false if all players have revealed', () => {
      game.currentRevealIndex = 3;
      expect(isPlayerTurnToReveal(game, 'player_0')).toBe(false);
    });
  });

  describe('toClientGameState', () => {
    let game: GameState;

    beforeEach(() => {
      const players = createTestPlayers(3);
      game = startHeist(createGame(players, 'basic', 'TEST'));
    });

    it('should include only the requesting player pocket cards', () => {
      const clientState = toClientGameState(game, 'player_0');

      expect(clientState.myPocketCards).toHaveLength(2);
      expect(clientState.myPocketCards).toEqual(game.players[0].pocketCards);
    });

    it('should hide other players pocket cards', () => {
      const clientState = toClientGameState(game, 'player_0');

      clientState.players.forEach(p => {
        expect(p).not.toHaveProperty('pocketCards');
        expect(p.hasCards).toBe(true);
        expect(p.cardCount).toBe(2);
      });
    });

    it('should include public player info', () => {
      const clientState = toClientGameState(game, 'player_0');

      clientState.players.forEach((p, i) => {
        expect(p.id).toBe(`player_${i}`);
        expect(p.name).toBe(`Player ${i}`);
        expect(p.isHost).toBe(i === 0);
        expect(p.isConnected).toBe(true);
      });
    });

    it('should include game state info', () => {
      const clientState = toClientGameState(game, 'player_0');

      expect(clientState.roomCode).toBe('TEST');
      expect(clientState.currentRound).toBe('pre_flop');
      expect(clientState.gameMode).toBe('basic');
      expect(clientState.status).toBe('in_progress');
    });

    it('should include current hand evaluation when community cards exist', () => {
      // Advance to flop so we have community cards for hand evaluation
      const flopGame = advanceRound(game);
      const clientState = toClientGameState(flopGame, 'player_0');

      expect(clientState.myCurrentHand).toBeDefined();
      expect(clientState.myCurrentHand?.rankName).toBeDefined();
    });

    it('should return null myCurrentHand in pre_flop (not enough cards)', () => {
      const clientState = toClientGameState(game, 'player_0');

      // With only 2 pocket cards and no community cards, evaluateHand returns null
      expect(clientState.myCurrentHand).toBeNull();
    });

    it('should return empty pocket cards for unknown player', () => {
      const clientState = toClientGameState(game, 'unknown');

      expect(clientState.myPocketCards).toHaveLength(0);
    });
  });
});
