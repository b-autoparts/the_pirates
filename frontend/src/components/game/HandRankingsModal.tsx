'use client';

import { HAND_RANKINGS } from '@/types';
import { Button } from '@/components/ui/Button';

interface HandRankingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HandRankingsModal({ isOpen, onClose }: HandRankingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Poker Hand Rankings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          From weakest (1) to strongest (10):
        </p>

        <div className="space-y-3">
          {HAND_RANKINGS.map((hand) => (
            <div
              key={hand.rank}
              className="bg-gray-800 rounded-lg p-3 border-l-4"
              style={{
                borderColor: `hsl(${(hand.rank - 1) * 12}, 70%, 50%)`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded">
                  #{hand.rank}
                </span>
                <span className="text-white font-semibold">{hand.name}</span>
              </div>
              <div className="text-yellow-400 text-sm font-mono mb-1">
                {hand.example}
              </div>
              <div className="text-gray-400 text-xs">
                {hand.description}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Button onClick={onClose} variant="secondary" className="w-full">
            Got it!
          </Button>
        </div>
      </div>
    </div>
  );
}
