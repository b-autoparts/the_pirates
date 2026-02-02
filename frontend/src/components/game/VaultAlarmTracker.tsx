'use client';

interface VaultAlarmTrackerProps {
  vaultsOpened: number;
  alarmsTriggered: number;
  currentHeist: number;
}

function TreasureIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-4 h-4 sm:w-6 sm:h-6 transition-all duration-300 ${
        filled ? 'text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.7)]' : 'text-gray-600'
      }`}
      fill="currentColor"
    >
      <path d="M5 4h14a2 2 0 012 2v2H3V6a2 2 0 012-2zm-2 6h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8zm7 2v2h4v-2h-4z" />
      {filled && (
        <path
          className="animate-pulse"
          d="M12 13a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1z"
          fill="#fef08a"
        />
      )}
    </svg>
  );
}

function TrapIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-4 h-4 sm:w-6 sm:h-6 transition-all duration-300 ${
        filled ? 'text-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.7)]' : 'text-gray-600'
      }`}
      fill="currentColor"
    >
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      {filled && (
        <>
          <circle cx="12" cy="12" r="3" className="animate-ping" fill="rgba(239,68,68,0.5)" />
          <circle cx="12" cy="12" r="2" fill="#ef4444" />
        </>
      )}
    </svg>
  );
}

function ProgressBar({
  current,
  max,
  colorClass,
  glowClass,
}: {
  current: number;
  max: number;
  colorClass: string;
  glowClass: string;
}) {
  const percentage = (current / max) * 100;

  return (
    <div className="relative w-16 sm:w-24 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        className={`absolute inset-y-0 left-0 ${colorClass} rounded-full transition-all duration-500 ease-out ${
          current > 0 ? glowClass : ''
        }`}
        style={{ width: `${percentage}%` }}
      />
      {/* Segment markers */}
      <div className="absolute inset-0 flex">
        {Array(max - 1)
          .fill(null)
          .map((_, i) => (
            <div
              key={i}
              className="flex-1 border-r border-gray-800/50"
            />
          ))}
        <div className="flex-1" />
      </div>
    </div>
  );
}

export function VaultAlarmTracker({
  vaultsOpened,
  alarmsTriggered,
  currentHeist,
}: VaultAlarmTrackerProps) {
  // Color-coded urgency for alarms
  const getAlarmUrgencyClass = () => {
    if (alarmsTriggered === 0) return 'text-green-400';
    if (alarmsTriggered === 1) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getTreasureProgressClass = () => {
    if (vaultsOpened === 3) return 'text-green-400';
    if (vaultsOpened >= 1) return 'text-yellow-400';
    return 'text-gray-400';
  };

  return (
    <div className="flex items-center gap-2 sm:gap-4 glass-effect px-2 sm:px-5 py-2 sm:py-3 rounded-xl">
      {/* Expedition Badge */}
      <div className="flex flex-col items-center">
        <span className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider">Exp.</span>
        <span className="text-lg sm:text-2xl font-display font-bold text-white">{currentHeist}</span>
      </div>

      <div className="w-px h-8 sm:h-10 bg-gray-600" />

      {/* Treasures Section */}
      <div className="flex flex-col gap-0.5 sm:gap-1">
        <div className="flex items-center gap-1 sm:gap-2">
          <span className={`text-xs sm:text-sm font-semibold ${getTreasureProgressClass()}`}>
            <span className="hidden sm:inline">Treasures</span>
            <span className="sm:hidden">Tres.</span>
          </span>
          <span className="text-[10px] sm:text-xs text-gray-400">
            {vaultsOpened}/3
          </span>
        </div>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <TreasureIcon key={`treasure-${i}`} filled={i < vaultsOpened} />
          ))}
          <ProgressBar
            current={vaultsOpened}
            max={3}
            colorClass="bg-gradient-to-r from-yellow-500 to-yellow-400"
            glowClass="shadow-glow-gold"
          />
        </div>
      </div>

      <div className="w-px h-8 sm:h-10 bg-gray-600" />

      {/* Traps Section */}
      <div className="flex flex-col gap-0.5 sm:gap-1">
        <div className="flex items-center gap-1 sm:gap-2">
          <span className={`text-xs sm:text-sm font-semibold ${getAlarmUrgencyClass()}`}>
            Traps
          </span>
          <span className="text-[10px] sm:text-xs text-gray-400">
            {alarmsTriggered}/3
          </span>
        </div>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <TrapIcon key={`trap-${i}`} filled={i < alarmsTriggered} />
          ))}
          <ProgressBar
            current={alarmsTriggered}
            max={3}
            colorClass={
              alarmsTriggered === 0
                ? 'bg-gray-500'
                : alarmsTriggered === 1
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-400'
                : 'bg-gradient-to-r from-red-600 to-red-500'
            }
            glowClass={
              alarmsTriggered >= 2 ? 'shadow-glow-red' : ''
            }
          />
        </div>
      </div>
    </div>
  );
}
