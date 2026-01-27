'use client';

interface VaultAlarmTrackerProps {
  vaultsOpened: number;
  alarmsTriggered: number;
  currentHeist: number;
}

export function VaultAlarmTracker({ vaultsOpened, alarmsTriggered, currentHeist }: VaultAlarmTrackerProps) {
  return (
    <div className="flex items-center gap-6 bg-gray-800/80 px-6 py-3 rounded-lg">
      <div className="text-white font-semibold">
        Expedition {currentHeist}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-yellow-400 font-semibold">Treasures:</span>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={`vault-${i}`}
              className={`w-6 h-6 rounded-full border-2 ${
                i < vaultsOpened
                  ? 'bg-yellow-400 border-yellow-500'
                  : 'bg-gray-700 border-gray-600'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-red-400 font-semibold">Traps:</span>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={`alarm-${i}`}
              className={`w-6 h-6 rounded-full border-2 ${
                i < alarmsTriggered
                  ? 'bg-red-500 border-red-600'
                  : 'bg-gray-700 border-gray-600'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
