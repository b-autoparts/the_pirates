import { createDeck, shuffleDeck, dealCards } from './deck';
import { Card } from './types';

describe('deck', () => {
  describe('createDeck', () => {
    it('should create a deck with 52 cards', () => {
      const deck = createDeck();
      expect(deck).toHaveLength(52);
    });

    it('should have 13 cards of each suit', () => {
      const deck = createDeck();
      const suits = ['hearts', 'diamonds', 'clubs', 'spades'];

      suits.forEach(suit => {
        const suitCards = deck.filter(card => card.suit === suit);
        expect(suitCards).toHaveLength(13);
      });
    });

    it('should have cards with values from 2 to 14', () => {
      const deck = createDeck();
      const values = deck.map(card => card.value);

      for (let v = 2; v <= 14; v++) {
        const cardsWithValue = values.filter(val => val === v);
        expect(cardsWithValue).toHaveLength(4); // One per suit
      }
    });

    it('should have unique IDs for each card', () => {
      const deck = createDeck();
      const ids = deck.map(card => card.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(52);
    });

    it('should format card IDs correctly', () => {
      const deck = createDeck();
      const aceOfSpades = deck.find(card => card.suit === 'spades' && card.value === 14);
      expect(aceOfSpades?.id).toBe('spades_14');
    });
  });

  describe('shuffleDeck', () => {
    it('should return a deck with 52 cards', () => {
      const deck = createDeck();
      const shuffled = shuffleDeck(deck);
      expect(shuffled).toHaveLength(52);
    });

    it('should contain all the same cards', () => {
      const deck = createDeck();
      const shuffled = shuffleDeck(deck);

      const originalIds = deck.map(c => c.id).sort();
      const shuffledIds = shuffled.map(c => c.id).sort();

      expect(shuffledIds).toEqual(originalIds);
    });

    it('should not modify the original deck', () => {
      const deck = createDeck();
      const originalOrder = [...deck.map(c => c.id)];
      shuffleDeck(deck);

      expect(deck.map(c => c.id)).toEqual(originalOrder);
    });

    it('should produce different orders on multiple shuffles', () => {
      const deck = createDeck();
      const shuffles = Array(10).fill(null).map(() =>
        shuffleDeck(deck).map(c => c.id).join(',')
      );

      // At least some shuffles should be different
      const uniqueShuffles = new Set(shuffles);
      expect(uniqueShuffles.size).toBeGreaterThan(1);
    });
  });

  describe('dealCards', () => {
    it('should deal the specified number of cards', () => {
      const deck = createDeck();
      const { dealt, remaining } = dealCards(deck, 5);

      expect(dealt).toHaveLength(5);
      expect(remaining).toHaveLength(47);
    });

    it('should remove dealt cards from the remaining deck', () => {
      const deck = createDeck();
      const { dealt, remaining } = dealCards(deck, 2);

      dealt.forEach(dealtCard => {
        const foundInRemaining = remaining.find(c => c.id === dealtCard.id);
        expect(foundInRemaining).toBeUndefined();
      });
    });

    it('should deal cards from the top of the deck', () => {
      const deck = createDeck();
      const { dealt } = dealCards(deck, 3);

      expect(dealt[0].id).toBe(deck[0].id);
      expect(dealt[1].id).toBe(deck[1].id);
      expect(dealt[2].id).toBe(deck[2].id);
    });

    it('should not modify the original deck', () => {
      const deck = createDeck();
      const originalLength = deck.length;
      dealCards(deck, 5);

      expect(deck).toHaveLength(originalLength);
    });

    it('should handle dealing zero cards', () => {
      const deck = createDeck();
      const { dealt, remaining } = dealCards(deck, 0);

      expect(dealt).toHaveLength(0);
      expect(remaining).toHaveLength(52);
    });

    it('should handle dealing all cards', () => {
      const deck = createDeck();
      const { dealt, remaining } = dealCards(deck, 52);

      expect(dealt).toHaveLength(52);
      expect(remaining).toHaveLength(0);
    });
  });
});
