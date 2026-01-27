import { GameState, Player, Chip, ChipColor, Round, GameMode, ShowdownResult, ClientGameState, PublicPlayer } from './types';
import { createDeck, shuffleDeck, dealCards } from './deck';
import { evaluateHand, compareHands } from './handEvaluator';
import { POCKET_CARDS_COUNT, FLOP_CARDS_COUNT, TURN_CARDS_COUNT, RIVER_CARDS_COUNT, VAULTS_TO_WIN, ALARMS_TO_LOSE, ROUND_CHIP_COLORS } from './constants';

function createChips(color: ChipColor, playerCount: number): Chip[] {
  const chips: Chip[] = [];
  for (let stars = 1; stars <= playerCount; stars++) {
    chips.push({ id: `${color}_${stars}`, color, stars, ownerId: null, locked: false });
  }
  return chips;
}

export function createGame(players: Player[], mode: GameMode, roomCode: string): GameState {
  return {
    roomCode,
    players: players.map(p => ({ ...p, pocketCards: [], chips: [], revealedHand: undefined, isReady: false })),
    deck: [],
    communityCards: [],
    availableChips: [],
    currentRound: 'pre_flop',
    currentHeist: 1,
    vaultsOpened: 0,
    alarmsTriggered: 0,
    showdownOrder: [],
    currentRevealIndex: 0,
    showdownResults: [],
    gameMode: mode,
    status: 'in_progress',
  };
}

export function startHeist(game: GameState): GameState {
  const deck = shuffleDeck(createDeck());
  let remainingDeck = deck;

  const updatedPlayers = game.players.map(player => {
    const { dealt, remaining } = dealCards(remainingDeck, POCKET_CARDS_COUNT);
    remainingDeck = remaining;
    return { ...player, pocketCards: dealt, chips: [], revealedHand: undefined, isReady: false };
  });

  return {
    ...game,
    deck: remainingDeck,
    communityCards: [],
    players: updatedPlayers,
    availableChips: createChips('white', game.players.length),
    currentRound: 'pre_flop',
    showdownOrder: [],
    currentRevealIndex: 0,
    showdownResults: [],
    status: 'in_progress',
  };
}

function setupShowdown(game: GameState): GameState {
  const playersWithChips = game.players.map(player => {
    const redChip = player.chips.find(c => c.color === 'red');
    return { playerId: player.id, stars: redChip?.stars || 0 };
  }).sort((a, b) => a.stars - b.stars);

  return { ...game, showdownOrder: playersWithChips.map(p => p.playerId), currentRevealIndex: 0, showdownResults: [] };
}

export function advanceRound(game: GameState): GameState {
  const progression: Record<Round, Round | null> = {
    pre_flop: 'flop', flop: 'turn', turn: 'river', river: 'showdown', showdown: null,
  };

  const nextRound = progression[game.currentRound];
  if (!nextRound) return game;

  let updatedGame = { ...game, currentRound: nextRound };
  let newCommunityCards = [...game.communityCards];
  let remainingDeck = [...game.deck];

  if (nextRound === 'flop') {
    const { dealt, remaining } = dealCards(remainingDeck, FLOP_CARDS_COUNT);
    newCommunityCards = dealt;
    remainingDeck = remaining;
  } else if (nextRound === 'turn') {
    const { dealt, remaining } = dealCards(remainingDeck, TURN_CARDS_COUNT);
    newCommunityCards = [...newCommunityCards, ...dealt];
    remainingDeck = remaining;
  } else if (nextRound === 'river') {
    const { dealt, remaining } = dealCards(remainingDeck, RIVER_CARDS_COUNT);
    newCommunityCards = [...newCommunityCards, ...dealt];
    remainingDeck = remaining;
  }

  updatedGame.communityCards = newCommunityCards;
  updatedGame.deck = remainingDeck;

  if (nextRound !== 'showdown') {
    const chipColor = ROUND_CHIP_COLORS[nextRound] as ChipColor;
    updatedGame.availableChips = createChips(chipColor, game.players.length);
    updatedGame.players = updatedGame.players.map(p => ({ ...p, isReady: false }));
  } else {
    updatedGame = setupShowdown(updatedGame);
  }

  return updatedGame;
}

export function takeChip(game: GameState, playerId: string, chipId: string): GameState {
  // Find chip from available chips or from another player
  const chip = game.availableChips.find(c => c.id === chipId);
  const playerChip = game.players.flatMap(p => p.chips).find(c => c.id === chipId);
  const targetChip = chip || playerChip;

  if (!targetChip || targetChip.locked) return game;

  const player = game.players.find(p => p.id === playerId);
  if (!player) return game;

  // Check if player already has a chip of this color
  if (player.chips.find(c => c.color === targetChip.color)) return game;

  // Remove chip from availableChips if it was there
  const updatedAvailableChips = game.availableChips.filter(c => c.id !== chipId);

  // Remove chip from any player who has it, then add to the taking player
  const updatedPlayers = game.players.map(p => {
    const chipsWithoutTarget = p.chips.filter(c => c.id !== chipId);
    if (p.id === playerId) {
      return { ...p, chips: [...chipsWithoutTarget, { ...targetChip, ownerId: playerId }] };
    }
    return { ...p, chips: chipsWithoutTarget };
  });

  return { ...game, availableChips: updatedAvailableChips, players: updatedPlayers };
}

export function returnChip(game: GameState, playerId: string, chipId: string): GameState {
  const player = game.players.find(p => p.id === playerId);
  if (!player) return game;

  const chip = player.chips.find(c => c.id === chipId);
  if (!chip || chip.locked) return game;

  const updatedPlayers = game.players.map(p => {
    if (p.id === playerId) {
      return { ...p, chips: p.chips.filter(c => c.id !== chipId) };
    }
    return p;
  });

  return { ...game, players: updatedPlayers, availableChips: [...game.availableChips, { ...chip, ownerId: null }] };
}

export function allPlayersHaveChips(game: GameState): boolean {
  if (game.currentRound === 'showdown') return true;
  const currentColor = ROUND_CHIP_COLORS[game.currentRound];
  return game.players.every(player => player.chips.some(chip => chip.color === currentColor));
}

export function revealPlayerHand(game: GameState, playerId: string): GameState {
  const player = game.players.find(p => p.id === playerId);
  if (!player) return game;

  const hand = evaluateHand(player.pocketCards, game.communityCards);
  const redChip = player.chips.find(c => c.color === 'red');

  let isCorrect = true;
  if (game.showdownResults.length > 0) {
    const previousResult = game.showdownResults[game.showdownResults.length - 1];
    isCorrect = compareHands(hand, previousResult.hand) >= 0;
  }

  const result: ShowdownResult = {
    playerId,
    playerName: player.name,
    hand,
    chipStars: redChip?.stars || 0,
    isCorrect,
  };

  const updatedPlayers = game.players.map(p => p.id === playerId ? { ...p, revealedHand: hand } : p);

  return {
    ...game,
    players: updatedPlayers,
    showdownResults: [...game.showdownResults, result],
    currentRevealIndex: game.currentRevealIndex + 1,
  };
}

export function checkShowdownComplete(game: GameState): GameState {
  if (game.showdownResults.length < game.players.length) return game;

  const allCorrect = game.showdownResults.every(r => r.isCorrect);
  let updatedGame = { ...game };

  if (allCorrect) {
    updatedGame.vaultsOpened += 1;
    updatedGame.status = updatedGame.vaultsOpened >= VAULTS_TO_WIN ? 'game_won' : 'heist_success';
  } else {
    updatedGame.alarmsTriggered += 1;
    updatedGame.status = updatedGame.alarmsTriggered >= ALARMS_TO_LOSE ? 'game_lost' : 'heist_failed';
  }

  return updatedGame;
}

export function startNextHeist(game: GameState): GameState {
  if (game.status === 'game_won' || game.status === 'game_lost') return game;
  return startHeist({ ...game, currentHeist: game.currentHeist + 1 });
}

export function isPlayerTurnToReveal(game: GameState, playerId: string): boolean {
  if (game.currentRound !== 'showdown') return false;
  if (game.currentRevealIndex >= game.showdownOrder.length) return false;
  return game.showdownOrder[game.currentRevealIndex] === playerId;
}

// Convert game state to client-safe version
export function toClientGameState(game: GameState, forPlayerId: string): ClientGameState {
  const player = game.players.find(p => p.id === forPlayerId);

  const publicPlayers: PublicPlayer[] = game.players.map(p => ({
    id: p.id,
    name: p.name,
    isHost: p.isHost,
    isConnected: p.isConnected,
    hasCards: p.pocketCards.length > 0,
    cardCount: p.pocketCards.length,
    chips: p.chips,
    revealedHand: p.revealedHand,
    isReady: p.isReady,
  }));

  // Evaluate current player's hand if they have cards
  let myCurrentHand = undefined;
  if (player && player.pocketCards.length > 0) {
    myCurrentHand = evaluateHand(player.pocketCards, game.communityCards);
  }

  return {
    roomCode: game.roomCode,
    players: publicPlayers,
    myPocketCards: player?.pocketCards || [],
    myCurrentHand,
    communityCards: game.communityCards,
    availableChips: game.availableChips,
    currentRound: game.currentRound,
    currentHeist: game.currentHeist,
    vaultsOpened: game.vaultsOpened,
    alarmsTriggered: game.alarmsTriggered,
    showdownOrder: game.showdownOrder,
    currentRevealIndex: game.currentRevealIndex,
    showdownResults: game.showdownResults,
    gameMode: game.gameMode,
    status: game.status,
  };
}
