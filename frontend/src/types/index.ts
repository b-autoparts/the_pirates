export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  value: number;
  id: string;
}

export type ChipColor = 'white' | 'yellow' | 'orange' | 'red';

export interface Chip {
  id: string;
  color: ChipColor;
  stars: number;
  ownerId: string | null;
  locked: boolean;
}

export interface EvaluatedHand {
  rank: string;
  rankName: string;
  cards: Card[];
  description: string;
  score: number;
}

export interface PublicPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isConnected: boolean;
  hasCards: boolean;
  cardCount: number;
  chips: Chip[];
  revealedHand?: EvaluatedHand;
  isReady: boolean;
}

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isConnected: boolean;
  pocketCards: Card[];
  chips: Chip[];
  revealedHand?: EvaluatedHand;
  isReady: boolean;
}

export type Round = 'pre_flop' | 'flop' | 'turn' | 'river' | 'showdown';
export type GameMode = 'basic' | 'advanced' | 'professional' | 'pirate_legend';
export type GameStatus = 'waiting' | 'in_progress' | 'heist_success' | 'heist_failed' | 'game_won' | 'game_lost';

export interface ShowdownResult {
  playerId: string;
  playerName: string;
  hand: EvaluatedHand;
  chipStars: number;
  isCorrect: boolean;
}

export interface ClientGameState {
  roomCode: string;
  players: PublicPlayer[];
  myPocketCards: Card[];
  myCurrentHand?: EvaluatedHand;
  communityCards: Card[];
  availableChips: Chip[];
  currentRound: Round;
  currentHeist: number;
  vaultsOpened: number;
  alarmsTriggered: number;
  showdownOrder: string[];
  currentRevealIndex: number;
  showdownResults: ShowdownResult[];
  gameMode: GameMode;
  status: GameStatus;
}

export interface Room {
  code: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  gameMode: GameMode;
  gameState: ClientGameState | null;
  createdAt: Date;
}

export const VALUE_NAMES: Record<number, string> = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
  11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '\u2665', diamonds: '\u2666', clubs: '\u2663', spades: '\u2660',
};

export const ROUND_NAMES: Record<Round, string> = {
  pre_flop: 'Pre-Flop',
  flop: 'The Flop',
  turn: 'The Turn',
  river: 'The River',
  showdown: 'Showdown',
};

export const CHIP_COLOR_STYLES: Record<ChipColor, string> = {
  white: 'bg-chip-white border-gray-400 text-black',
  yellow: 'bg-chip-yellow border-yellow-600 text-black',
  orange: 'bg-chip-orange border-orange-700 text-black',
  red: 'bg-chip-red border-red-800 text-black',
};

export const HAND_RANKINGS = [
  { rank: 1, name: 'High Card', example: 'A-K-9-5-2 (no matches)', description: 'No matching cards - highest card wins' },
  { rank: 2, name: 'Pair', example: 'K-K-7-4-2', description: 'Two cards of the same value' },
  { rank: 3, name: 'Two Pair', example: 'Q-Q-8-8-3', description: 'Two different pairs' },
  { rank: 4, name: 'Three of a Kind', example: 'J-J-J-6-2', description: 'Three cards of the same value' },
  { rank: 5, name: 'Straight', example: '5-6-7-8-9', description: 'Five consecutive cards (any suits)' },
  { rank: 6, name: 'Flush', example: '2-5-7-J-A (all hearts)', description: 'Five cards of the same suit' },
  { rank: 7, name: 'Full House', example: '10-10-10-4-4', description: 'Three of a kind + a pair' },
  { rank: 8, name: 'Four of a Kind', example: '9-9-9-9-K', description: 'Four cards of the same value' },
  { rank: 9, name: 'Straight Flush', example: '3-4-5-6-7 (all clubs)', description: 'Straight + Flush combined' },
  { rank: 10, name: 'Royal Flush', example: '10-J-Q-K-A (all spades)', description: 'A-K-Q-J-10 all same suit' },
];
