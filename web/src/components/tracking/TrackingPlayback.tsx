import React, { useState } from 'react';
import { PlayIcon, PauseIcon, RefreshIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface TrackingPlaybackProps {
  status: string;
}

export const TrackingPlayback: React.FC<TrackingPlaybackProps> = ({ status }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (status?.toLowerCase() !== 'completed') return null;

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    toast.success(isPlaying ? 'Playback paused' : 'Replaying pickup logistics telemetry...');
  };

  return (
    <Card className="p-4 bg-zinc-900 border border-zinc-800 text-white rounded-md shadow-xs flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-2">
        <RefreshIcon size={16} className="text-emerald-400" />
        <span className="font-bold">Completed Route Telemetry Playback</span>
      </div>

      <Button
        onClick={togglePlayback}
        size="sm"
        className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs font-mono h-8 cursor-pointer"
      >
        {isPlaying ? (
          <>
            <PauseIcon size={14} className="mr-1" /> Pause Replay
          </>
        ) : (
          <>
            <PlayIcon size={14} className="mr-1" /> Replay Route
          </>
        )}
      </Button>
    </Card>
  );
};
