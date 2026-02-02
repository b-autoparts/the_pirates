'use client';

import { ReactNode } from 'react';

interface PlayerPosition {
  id: string;
  element: ReactNode;
}

interface PokerTableProps {
  players: PlayerPosition[];
  centerContent: ReactNode;
  currentPlayerId: string;
}

// Calculate positions around an ellipse
// Players are positioned starting from the bottom (current player's perspective)
function getPlayerPosition(
  index: number,
  totalPlayers: number,
  tableWidth: number,
  tableHeight: number
): { x: number; y: number } {
  // Start from bottom center and go clockwise
  // Offset by -90 degrees (π/2) to start from bottom
  const angle = ((2 * Math.PI * index) / totalPlayers) - (Math.PI / 2);

  // Ellipse radii (slightly smaller than container to fit player cards)
  const radiusX = tableWidth * 0.42;
  const radiusY = tableHeight * 0.38;

  // Center of the ellipse
  const centerX = tableWidth / 2;
  const centerY = tableHeight / 2;

  return {
    x: centerX + radiusX * Math.cos(angle),
    y: centerY + radiusY * Math.sin(angle),
  };
}

export function PokerTable({ players, centerContent, currentPlayerId }: PokerTableProps) {
  // Filter out current player - they're shown at the bottom separately
  const otherPlayers = players.filter(p => p.id !== currentPlayerId);
  const totalOtherPlayers = otherPlayers.length;

  // Table dimensions (relative to container)
  const tableWidth = 100; // percentage
  const tableHeight = 100; // percentage

  return (
    <div className="relative w-full aspect-[16/10] max-w-4xl mx-auto">
      {/* Table felt background */}
      <div className="absolute inset-4 rounded-[50%] bg-gradient-to-br from-green-800 via-green-900 to-green-950 shadow-2xl border-8 border-amber-900/80">
        {/* Inner felt texture */}
        <div className="absolute inset-2 rounded-[50%] border-2 border-green-700/30" />

        {/* Table rail highlight */}
        <div className="absolute inset-0 rounded-[50%] bg-gradient-to-b from-white/5 to-transparent" />
      </div>

      {/* Center content (community cards, chip selector) */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="z-10">
          {centerContent}
        </div>
      </div>

      {/* Other players positioned around the table */}
      {otherPlayers.map((player, index) => {
        const position = getPlayerPosition(index, totalOtherPlayers, tableWidth, tableHeight);

        return (
          <div
            key={player.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
            }}
          >
            {player.element}
          </div>
        );
      })}
    </div>
  );
}

// Simpler version for smaller player counts that uses fixed positions
export function PokerTableFixed({
  players,
  centerContent,
  currentPlayerId
}: PokerTableProps) {
  const otherPlayers = players.filter(p => p.id !== currentPlayerId);
  const count = otherPlayers.length;

  // Fixed positions based on player count (percentages)
  const getFixedPositions = (playerCount: number): Array<{ left: string; top: string }> => {
    switch (playerCount) {
      case 1:
        return [{ left: '50%', top: '8%' }];
      case 2:
        return [
          { left: '25%', top: '15%' },
          { left: '75%', top: '15%' },
        ];
      case 3:
        return [
          { left: '15%', top: '30%' },
          { left: '50%', top: '8%' },
          { left: '85%', top: '30%' },
        ];
      case 4:
        return [
          { left: '10%', top: '40%' },
          { left: '30%', top: '8%' },
          { left: '70%', top: '8%' },
          { left: '90%', top: '40%' },
        ];
      case 5:
        return [
          { left: '8%', top: '45%' },
          { left: '20%', top: '12%' },
          { left: '50%', top: '5%' },
          { left: '80%', top: '12%' },
          { left: '92%', top: '45%' },
        ];
      case 6:
        return [
          { left: '5%', top: '50%' },
          { left: '15%', top: '18%' },
          { left: '40%', top: '5%' },
          { left: '60%', top: '5%' },
          { left: '85%', top: '18%' },
          { left: '95%', top: '50%' },
        ];
      case 7:
        return [
          { left: '5%', top: '55%' },
          { left: '10%', top: '25%' },
          { left: '30%', top: '5%' },
          { left: '50%', top: '3%' },
          { left: '70%', top: '5%' },
          { left: '90%', top: '25%' },
          { left: '95%', top: '55%' },
        ];
      case 8:
        return [
          { left: '3%', top: '55%' },
          { left: '8%', top: '30%' },
          { left: '25%', top: '8%' },
          { left: '45%', top: '3%' },
          { left: '55%', top: '3%' },
          { left: '75%', top: '8%' },
          { left: '92%', top: '30%' },
          { left: '97%', top: '55%' },
        ];
      default: // 9+
        return [
          { left: '3%', top: '55%' },
          { left: '5%', top: '30%' },
          { left: '18%', top: '10%' },
          { left: '35%', top: '3%' },
          { left: '50%', top: '2%' },
          { left: '65%', top: '3%' },
          { left: '82%', top: '10%' },
          { left: '95%', top: '30%' },
          { left: '97%', top: '55%' },
        ];
    }
  };

  const positions = getFixedPositions(count);

  return (
    <>
      {/* Mobile layout: vertical stacked */}
      <div className="md:hidden flex flex-col gap-3 px-1">
        {/* Other players - horizontal scroll */}
        {otherPlayers.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory">
            {otherPlayers.map((player) => (
              <div key={player.id} className="flex-shrink-0 snap-start">
                {player.element}
              </div>
            ))}
          </div>
        )}

        {/* Table felt with center content */}
        <div className="relative rounded-3xl bg-gradient-to-br from-green-800 via-green-900 to-green-950 shadow-2xl border-4 border-amber-900/80 overflow-hidden p-4">
          {/* Inner felt border */}
          <div className="absolute inset-2 rounded-2xl border border-green-700/40 pointer-events-none" />
          {/* Table rail highlight */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
          {/* Felt texture */}
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
              backgroundSize: '20px 20px'
            }}
          />
          <div className="relative z-10">
            {centerContent}
          </div>
        </div>
      </div>

      {/* Desktop layout: elliptical table with positioned players */}
      <div className="hidden md:block relative w-full aspect-[16/9] max-w-5xl mx-auto min-h-[300px]">
        {/* Table felt background */}
        <div className="absolute inset-x-4 inset-y-8 rounded-[50%] bg-gradient-to-br from-green-800 via-green-900 to-green-950 shadow-2xl border-8 border-amber-900/80 overflow-hidden">
          {/* Inner felt border */}
          <div className="absolute inset-3 rounded-[50%] border-2 border-green-700/40" />

          {/* Table rail highlight */}
          <div className="absolute inset-0 rounded-[50%] bg-gradient-to-b from-white/5 to-transparent" />

          {/* Subtle felt texture pattern */}
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
              backgroundSize: '20px 20px'
            }}
          />
        </div>

        {/* Center content (community cards, chip selector) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="z-10 pointer-events-auto">
            {centerContent}
          </div>
        </div>

        {/* Other players positioned around the table */}
        {otherPlayers.map((player, index) => {
          const pos = positions[index] || { left: '50%', top: '50%' };

          return (
            <div
              key={player.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-300"
              style={{
                left: pos.left,
                top: pos.top,
              }}
            >
              {player.element}
            </div>
          );
        })}
      </div>
    </>
  );
}
