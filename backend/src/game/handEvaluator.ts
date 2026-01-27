import { Card, EvaluatedHand, HandRank, HAND_RANK_NAMES, VALUE_NAMES } from './types';

function getCombinations(cards: Card[]): Card[][] {
  const result: Card[][] = [];
  function combine(start: number, combo: Card[]) {
    if (combo.length === 5) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < cards.length; i++) {
      combo.push(cards[i]);
      combine(i + 1, combo);
      combo.pop();
    }
  }
  combine(0, []);
  return result;
}

function getValueCounts(cards: Card[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const card of cards) {
    counts.set(card.value, (counts.get(card.value) || 0) + 1);
  }
  return counts;
}

function getSortedValues(cards: Card[]): number[] {
  return cards.map(c => c.value).sort((a, b) => b - a);
}

function checkStraight(cards: Card[]): number | null {
  const values = [...new Set(cards.map(c => c.value))].sort((a, b) => b - a);
  if (values.length < 5) return null;
  if (values[0] - values[4] === 4) return values[0];
  // Wheel (A-2-3-4-5)
  if (values.includes(14) && values.includes(2) && values.includes(3) &&
      values.includes(4) && values.includes(5)) {
    return 5;
  }
  return null;
}

function isFlush(cards: Card[]): boolean {
  return new Set(cards.map(c => c.suit)).size === 1;
}

function evaluateFiveCards(cards: Card[]): EvaluatedHand {
  const valueCounts = getValueCounts(cards);
  const counts = [...valueCounts.values()].sort((a, b) => b - a);
  const sortedValues = getSortedValues(cards);
  const flush = isFlush(cards);
  const straightHigh = checkStraight(cards);

  let rank: HandRank;
  let description: string;
  let score: number;

  if (flush && straightHigh === 14) {
    rank = 'royal_flush';
    description = 'Royal Flush';
    score = 10e10;
  } else if (flush && straightHigh !== null) {
    rank = 'straight_flush';
    description = `Straight Flush, ${VALUE_NAMES[straightHigh]} high`;
    score = 9e10 + straightHigh;
  } else if (counts[0] === 4) {
    const quadValue = [...valueCounts.entries()].find(([, c]) => c === 4)![0];
    const kicker = [...valueCounts.entries()].find(([, c]) => c === 1)![0];
    rank = 'four_of_a_kind';
    description = `Four ${VALUE_NAMES[quadValue]}s`;
    score = 8e10 + quadValue * 100 + kicker;
  } else if (counts[0] === 3 && counts[1] === 2) {
    const tripValue = [...valueCounts.entries()].find(([, c]) => c === 3)![0];
    const pairValue = [...valueCounts.entries()].find(([, c]) => c === 2)![0];
    rank = 'full_house';
    description = `Full House, ${VALUE_NAMES[tripValue]}s full of ${VALUE_NAMES[pairValue]}s`;
    score = 7e10 + tripValue * 100 + pairValue;
  } else if (flush) {
    rank = 'flush';
    description = `Flush, ${VALUE_NAMES[sortedValues[0]]} high`;
    score = 6e10 + sortedValues[0] * 1e4 + sortedValues[1] * 1e3 + sortedValues[2] * 100 + sortedValues[3] * 10 + sortedValues[4];
  } else if (straightHigh !== null) {
    rank = 'straight';
    description = `Straight, ${VALUE_NAMES[straightHigh]} high`;
    score = 5e10 + straightHigh;
  } else if (counts[0] === 3) {
    const tripValue = [...valueCounts.entries()].find(([, c]) => c === 3)![0];
    const kickers = [...valueCounts.entries()].filter(([, c]) => c === 1).map(([v]) => v).sort((a, b) => b - a);
    rank = 'three_of_a_kind';
    description = `Three ${VALUE_NAMES[tripValue]}s`;
    score = 4e10 + tripValue * 1e4 + kickers[0] * 100 + kickers[1];
  } else if (counts[0] === 2 && counts[1] === 2) {
    const pairs = [...valueCounts.entries()].filter(([, c]) => c === 2).map(([v]) => v).sort((a, b) => b - a);
    const kicker = [...valueCounts.entries()].find(([, c]) => c === 1)![0];
    rank = 'two_pair';
    description = `Two Pair, ${VALUE_NAMES[pairs[0]]}s and ${VALUE_NAMES[pairs[1]]}s`;
    score = 3e10 + pairs[0] * 1e4 + pairs[1] * 100 + kicker;
  } else if (counts[0] === 2) {
    const pairValue = [...valueCounts.entries()].find(([, c]) => c === 2)![0];
    const kickers = [...valueCounts.entries()].filter(([, c]) => c === 1).map(([v]) => v).sort((a, b) => b - a);
    rank = 'pair';
    description = `Pair of ${VALUE_NAMES[pairValue]}s`;
    score = 2e10 + pairValue * 1e6 + kickers[0] * 1e4 + kickers[1] * 100 + kickers[2];
  } else {
    rank = 'high_card';
    description = `${VALUE_NAMES[sortedValues[0]]} high`;
    score = 1e10 + sortedValues[0] * 1e7 + sortedValues[1] * 1e5 + sortedValues[2] * 1e3 + sortedValues[3] * 10 + sortedValues[4];
  }

  return { rank, rankName: HAND_RANK_NAMES[rank], cards, description, score };
}

export function evaluateHand(pocketCards: Card[], communityCards: Card[]): EvaluatedHand {
  const allCards = [...pocketCards, ...communityCards];
  const combinations = getCombinations(allCards);
  let bestHand: EvaluatedHand | null = null;
  for (const combo of combinations) {
    const hand = evaluateFiveCards(combo);
    if (!bestHand || hand.score > bestHand.score) {
      bestHand = hand;
    }
  }
  return bestHand!;
}

export function compareHands(handA: EvaluatedHand, handB: EvaluatedHand): number {
  if (handA.score > handB.score) return 1;
  if (handA.score < handB.score) return -1;
  return 0;
}
