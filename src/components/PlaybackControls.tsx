import React from 'react';
import { Square, Play, Pause, AlertCircle } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onEmergencyStop: () => void;
}

const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onPlay,
  onStop,
  onEmergencyStop
}) => {
  return (
    <div 
      className="flex items-center justify-center mobile-button-spacing py-6 safe-area-bottom"
      role="toolbar"
      aria-label="Audio playback controls"
    >
      {/* Emergency Stop */}
      <button
        type="button"
        onClick={onEmergencyStop}
        className="touch-target-large bg-status-danger/20 hover:bg-status-danger/40 border border-status-danger/30 transition-all duration-300 rounded-full flex items-center justify-center glow hover:shadow-glow group"
        aria-label="Emergency Stop - Immediately stops all audio playback"
        aria-describedby="emergency-stop-hint"
      >
        <Square className="w-7 h-7 text-status-danger fill-current group-hover:scale-110 transition-transform duration-200" aria-hidden="true" />
        <span id="emergency-stop-hint" className="sr-only">
          This will immediately stop all audio and end any active modes
        </span>
      </button>
      
      {/* Play/Pause */}
      <button
        type="button"
        onClick={onPlay}
        className={`touch-target-large transition-all duration-300 rounded-full flex items-center justify-center bg-button hover:scale-105 thumb-zone-bottom ${
          isPlaying 
            ? 'bg-status-accent glow pulse-gentle' 
            : 'bg-deep-horizon hover:bg-aqua-calm'
        }`}
        aria-label={isPlaying ? 'Pause audio playback' : 'Start audio playback'}
        aria-pressed={isPlaying}
        aria-describedby={`playback-status-${isPlaying ? 'playing' : 'paused'}`}
      >
        {isPlaying ? (
          <Pause className="w-9 h-9 text-cloud-whisper" aria-hidden="true" />
        ) : (
          <Play className="w-9 h-9 text-cloud-whisper ml-1" aria-hidden="true" />
        )}
        <span id={`playback-status-${isPlaying ? 'playing' : 'paused'}`} className="sr-only">
          {isPlaying ? 'Audio is currently playing' : 'Audio is paused'}
        </span>
      </button>
      
      {/* Volume Indicator/Stop */}
      <button
        type="button"
        onClick={onStop}
        className="touch-target-large bg-bg-interactive/20 hover:bg-bg-interactive/40 border border-bg-interactive/30 transition-all duration-300 rounded-full flex items-center justify-center hover:scale-105"
        aria-label="Stop audio playback and reset to beginning"
        aria-describedby="stop-hint"
      >
        <AlertCircle className="w-7 h-7 text-text-secondary hover:text-cloud-whisper transition-colors duration-200" aria-hidden="true" />
        <span id="stop-hint" className="sr-only">
          Stop audio and return to beginning of selected sound
        </span>
      </button>
    </div>
  );
};

export default PlaybackControls;
