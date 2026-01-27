import { evaluateHand, compareHands } from './handEvaluator';
import { Card } from './types';

// Helper to create cards
function card(suit: 'hearts' | 'diamonds' | 'clubs' | 'spades', value: number): Card {
  return { suit, value, id: `${suit}_${value}` };
}

describe('handEvaluator', () => {
  describe('evaluateHand', () => {
    describe('Royal Flush', () => {
      it('should detect a royal flush', () => {
        const pocket = [card('hearts', 14), card('hearts', 13)];
        const community = [card('hearts', 12), card('hearts', 11), card('hearts', 10), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('royal_flush');
        expect(result.rankName).toBe('Royal Flush');
      });
    });

    describe('Straight Flush', () => {
      it('should detect a straight flush', () => {
        const pocket = [card('spades', 9), card('spades', 8)];
        const community = [card('spades', 7), card('spades', 6), card('spades', 5), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight_flush');
        expect(result.rankName).toBe('Straight Flush');
      });

      it('should detect a wheel straight flush (A-2-3-4-5)', () => {
        const pocket = [card('clubs', 14), card('clubs', 2)];
        const community = [card('clubs', 3), card('clubs', 4), card('clubs', 5), card('hearts', 10), card('diamonds', 10)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight_flush');
      });
    });

    describe('Four of a Kind', () => {
      it('should detect four of a kind', () => {
        const pocket = [card('hearts', 10), card('diamonds', 10)];
        const community = [card('clubs', 10), card('spades', 10), card('hearts', 5), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('four_of_a_kind');
        expect(result.rankName).toBe('Four of a Kind');
        expect(result.description).toContain('Four 10s');
      });
    });

    describe('Full House', () => {
      it('should detect a full house', () => {
        const pocket = [card('hearts', 8), card('diamonds', 8)];
        const community = [card('clubs', 8), card('spades', 5), card('hearts', 5), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('full_house');
        expect(result.rankName).toBe('Full House');
        expect(result.description).toContain('8s full of 5s');
      });

      it('should select the best full house when multiple are possible', () => {
        const pocket = [card('hearts', 10), card('diamonds', 10)];
        const community = [card('clubs', 10), card('spades', 8), card('hearts', 8), card('clubs', 8), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('full_house');
        // Should choose 10s full of 8s over 8s full of 10s
        expect(result.description).toContain('10s full of 8s');
      });
    });

    describe('Flush', () => {
      it('should detect a flush', () => {
        const pocket = [card('hearts', 14), card('hearts', 10)];
        const community = [card('hearts', 7), card('hearts', 4), card('hearts', 2), card('clubs', 13), card('diamonds', 12)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('flush');
        expect(result.rankName).toBe('Flush');
        expect(result.description).toContain('A high');
      });

      it('should select the best flush when more than 5 suited cards', () => {
        const pocket = [card('hearts', 14), card('hearts', 10)];
        const community = [card('hearts', 13), card('hearts', 7), card('hearts', 4), card('hearts', 2), card('diamonds', 12)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('flush');
        // Should include A, K, 10, 7, 4 (highest cards)
      });
    });

    describe('Straight', () => {
      it('should detect a straight', () => {
        const pocket = [card('hearts', 10), card('diamonds', 9)];
        const community = [card('clubs', 8), card('spades', 7), card('hearts', 6), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight');
        expect(result.rankName).toBe('Straight');
        expect(result.description).toContain('10 high');
      });

      it('should detect a wheel straight (A-2-3-4-5)', () => {
        const pocket = [card('hearts', 14), card('diamonds', 2)];
        const community = [card('clubs', 3), card('spades', 4), card('hearts', 5), card('clubs', 10), card('diamonds', 10)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight');
        expect(result.description).toContain('5 high');
      });

      it('should detect a broadway straight (10-J-Q-K-A)', () => {
        const pocket = [card('hearts', 14), card('diamonds', 13)];
        const community = [card('clubs', 12), card('spades', 11), card('hearts', 10), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight');
        expect(result.description).toContain('A high');
      });
    });

    describe('Three of a Kind', () => {
      it('should detect three of a kind', () => {
        const pocket = [card('hearts', 7), card('diamonds', 7)];
        const community = [card('clubs', 7), card('spades', 12), card('hearts', 10), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('three_of_a_kind');
        expect(result.rankName).toBe('Three of a Kind');
        expect(result.description).toContain('Three 7s');
      });
    });

    describe('Two Pair', () => {
      it('should detect two pair', () => {
        const pocket = [card('hearts', 11), card('diamonds', 11)];
        const community = [card('clubs', 6), card('spades', 6), card('hearts', 10), card('clubs', 2), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('two_pair');
        expect(result.rankName).toBe('Two Pair');
        expect(result.description).toContain('Js and 6s');
      });

      it('should select the best two pair when three pairs are possible', () => {
        const pocket = [card('hearts', 14), card('diamonds', 14)];
        const community = [card('clubs', 10), card('spades', 10), card('hearts', 5), card('clubs', 5), card('diamonds', 3)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('two_pair');
        // Should choose Aces and 10s (highest pairs)
        expect(result.description).toContain('As and 10s');
      });
    });

    describe('Pair', () => {
      it('should detect a pair', () => {
        const pocket = [card('hearts', 9), card('diamonds', 9)];
        const community = [card('clubs', 14), card('spades', 12), card('hearts', 10), card('clubs', 4), card('diamonds', 2)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('pair');
        expect(result.rankName).toBe('Pair');
        expect(result.description).toContain('Pair of 9s');
      });
    });

    describe('High Card', () => {
      it('should detect high card when no other hand is made', () => {
        const pocket = [card('hearts', 14), card('diamonds', 10)];
        const community = [card('clubs', 8), card('spades', 6), card('hearts', 4), card('clubs', 3), card('diamonds', 2)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('high_card');
        expect(result.rankName).toBe('High Card');
        expect(result.description).toContain('A high');
      });
    });

    describe('Edge cases', () => {
      it('should work with exactly 5 cards (pocket + 3 community)', () => {
        const pocket = [card('hearts', 14), card('diamonds', 13)];
        const community = [card('clubs', 12), card('spades', 11), card('hearts', 10)];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('straight');
      });

      it('should handle 7 cards (full board)', () => {
        const pocket = [card('hearts', 14), card('diamonds', 14)];
        const community = [
          card('clubs', 14), card('spades', 9), card('hearts', 7),
          card('clubs', 4), card('diamonds', 2)
        ];
        const result = evaluateHand(pocket, community);

        expect(result.rank).toBe('three_of_a_kind');
      });
    });
  });

  describe('compareHands', () => {
    it('should return positive when handA is better', () => {
      const pocket1 = [card('hearts', 14), card('diamonds', 14)];
      const pocket2 = [card('hearts', 10), card('diamonds', 10)];
      const community = [card('clubs', 5), card('spades', 6), card('hearts', 8), card('clubs', 2), card('diamonds', 3)];

      const handA = evaluateHand(pocket1, community); // Pair of Aces
      const handB = evaluateHand(pocket2, community); // Pair of 10s

      expect(compareHands(handA, handB)).toBeGreaterThan(0);
    });

    it('should return negative when handB is better', () => {
      const pocket1 = [card('hearts', 5), card('diamonds', 6)];
      const pocket2 = [card('hearts', 14), card('diamonds', 13)];
      const community = [card('clubs', 14), card('spades', 13), card('hearts', 12), card('clubs', 2), card('diamonds', 3)];

      const handA = evaluateHand(pocket1, community); // Two pair (Aces and Kings from community)
      const handB = evaluateHand(pocket2, community); // Two pair with better kicker

      expect(compareHands(handA, handB)).toBeLessThan(0);
    });

    it('should return 0 for equal hands', () => {
      const pocket = [card('hearts', 2), card('diamonds', 3)];
      const community = [card('clubs', 14), card('spades', 14), card('hearts', 10), card('clubs', 8), card('diamonds', 6)];

      const handA = evaluateHand(pocket, community);
      const handB = evaluateHand(pocket, community);

      expect(compareHands(handA, handB)).toBe(0);
    });

    it('should correctly rank different hand types', () => {
      const community = [card('clubs', 5), card('spades', 6), card('hearts', 7), card('diamonds', 8), card('clubs', 2)];

      // High card
      const highCard = evaluateHand([card('hearts', 14), card('diamonds', 10)], community);
      // Pair
      const pair = evaluateHand([card('hearts', 5), card('diamonds', 10)], community);
      // Two pair
      const twoPair = evaluateHand([card('hearts', 5), card('diamonds', 6)], community);
      // Straight
      const straight = evaluateHand([card('hearts', 4), card('diamonds', 9)], community);

      expect(compareHands(pair, highCard)).toBeGreaterThan(0);
      expect(compareHands(twoPair, pair)).toBeGreaterThan(0);
      expect(compareHands(straight, twoPair)).toBeGreaterThan(0);
    });
  });
});
