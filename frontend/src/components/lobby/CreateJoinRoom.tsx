'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CreateJoinRoomProps {
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  error?: string;
}

export function CreateJoinRoom({ onCreateRoom, onJoinRoom, error }: CreateJoinRoomProps) {
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');

  const handleCreate = () => {
    if (playerName.trim()) {
      onCreateRoom(playerName.trim());
    }
  };

  const handleJoin = () => {
    if (playerName.trim() && roomCode.trim()) {
      onJoinRoom(roomCode.trim().toUpperCase(), playerName.trim());
    }
  };

  return (
    <div className="max-w-md mx-auto">
      {mode === 'choose' && (
        <div className="space-y-4">
          <Button onClick={() => setMode('create')} size="lg" className="w-full">
            Create Room
          </Button>
          <Button onClick={() => setMode('join')} variant="secondary" size="lg" className="w-full">
            Join Room
          </Button>
        </div>
      )}

      {mode === 'create' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white text-center">Create a Room</h2>
          <Input
            value={playerName}
            onChange={setPlayerName}
            placeholder="Your name"
            maxLength={20}
            autoFocus
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-2">
            <Button onClick={() => setMode('choose')} variant="secondary" className="flex-1">
              Back
            </Button>
            <Button onClick={handleCreate} disabled={!playerName.trim()} className="flex-1">
              Create
            </Button>
          </div>
        </div>
      )}

      {mode === 'join' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white text-center">Join a Room</h2>
          <Input
            value={playerName}
            onChange={setPlayerName}
            placeholder="Your name"
            maxLength={20}
            autoFocus
          />
          <Input
            value={roomCode}
            onChange={(v) => setRoomCode(v.toUpperCase())}
            placeholder="Room code (e.g., ABC123)"
            maxLength={6}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-2">
            <Button onClick={() => setMode('choose')} variant="secondary" className="flex-1">
              Back
            </Button>
            <Button
              onClick={handleJoin}
              disabled={!playerName.trim() || roomCode.length !== 6}
              className="flex-1"
            >
              Join
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
