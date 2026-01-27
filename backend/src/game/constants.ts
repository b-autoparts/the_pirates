export const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
export const VALUES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;

export const CHIP_COLORS = ['white', 'yellow', 'orange', 'red'] as const;
export const ROUND_CHIP_COLORS = {
  pre_flop: 'white',
  flop: 'yellow',
  turn: 'orange',
  river: 'red',
  showdown: 'red',
} as const;

export const MAX_PLAYERS = 10;
export const MIN_PLAYERS = 2;
export const VAULTS_TO_WIN = 3;
export const ALARMS_TO_LOSE = 3;
export const POCKET_CARDS_COUNT = 2;
export const FLOP_CARDS_COUNT = 3;
export const TURN_CARDS_COUNT = 1;
export const RIVER_CARDS_COUNT = 1;
