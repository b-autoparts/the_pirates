// Card representation
export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  value: number; // 2-14, where 11=J, 12=Q, 13=K, 14=A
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

export interface EvaluatedHand {
  rank: HandRank;
  rankName: string;
  cards: Card[];
  description: string;
  score: number;
}

export type HandRank =
  | 'high_card'
  | 'pair'
  | 'two_pair'
  | 'three_of_a_kind'
  | 'straight'
  | 'flush'
  | 'full_house'
  | 'four_of_a_kind'
  | 'straight_flush'
  | 'royal_flush';

export const HAND_RANK_VALUES: Record<HandRank, number> = {
  high_card: 1,
  pair: 2,
  two_pair: 3,
  three_of_a_kind: 4,
  straight: 5,
  flush: 6,
  full_house: 7,
  four_of_a_kind: 8,
  straight_flush: 9,
  royal_flush: 10,
};

export const HAND_RANK_NAMES: Record<HandRank, string> = {
  high_card: 'High Card',
  pair: 'Pair',
  two_pair: 'Two Pair',
  three_of_a_kind: 'Three of a Kind',
  straight: 'Straight',
  flush: 'Flush',
  full_house: 'Full House',
  four_of_a_kind: 'Four of a Kind',
  straight_flush: 'Straight Flush',
  royal_flush: 'Royal Flush',
};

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

export interface GameState {
  roomCode: string;
  players: Player[];
  deck: Card[];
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
  gameState: GameState | null;
  createdAt: Date;
}

export const VALUE_NAMES: Record<number, string> = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
  11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠',
};

// Client-safe versions (hide other players' pocket cards)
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
