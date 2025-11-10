import React, { useCallback } from 'react';
import { Square, Play, Pause, AlertCircle } from 'lucide-react';
import { Button } from './ui';

interface EnhancedPlaybackControlsProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onEmergencyStop: () => void;
  isLoading?: boolean;
  loadingProgress?: number;
  loadingStage?: 'idle' | 'loading' | 'success' | 'error';
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
}

const EnhancedPlaybackControls: React.FC<EnhancedPlaybackControlsProps> = ({
  isPlaying,
  onPlay,
  onStop,
  onEmergencyStop,
  isLoading = false,
  loadingProgress = 0,
  loadingStage = 'idle',
  retryCount = 0,
  maxRetries = 5,
  onRetry
}) => {
  // Handle play/pause with haptic feedback
  const handlePlayPause = useCallback(() => {
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      if (isPlaying) {
        // Pausing - light vibration
        navigator.vibrate(10);
      } else {
        // Playing - medium vibration
        navigator.vibrate([10, 30, 10]);
      }
    }

    if (isPlaying) {
      onStop();
    } else {
      onPlay();
    }
  }, [isPlaying, onPlay, onStop]);

  // Handle emergency stop with stronger haptic feedback
  const handleEmergencyStop = useCallback(() => {
    // Strong haptic feedback for emergency
    if ('vibrate' in navigator) {
      navigator.vibrate([20, 100, 20, 100, 20]);
    }

    onEmergencyStop();
  }, [onEmergencyStop]);
  
  return (
    <div className="space-y-4 mt-4">
      {/* Enhanced Play/Stop Controls */}
      <div className="flex gap-3">
        <Button
          onClick={handlePlayPause}
          variant="primary"
          size="xl"
          touchTarget="xl"
          className="flex-1"
          aria-label={isPlaying ? 'Pause audio playback' : 'Start audio playback'}
          aria-pressed={isPlaying}
          aria-describedby={`playback-status-${isPlaying ? 'playing' : 'paused'}`}
          disabled={isLoading}
        >
          <div className="flex items-center justify-center gap-3">
            {isPlaying ? (
              <Pause className="w-8 h-8 text-white" />
            ) : (
              <Play className="w-8 h-8 text-white ml-1" />
            )}
            <span className="text-xl text-white font-bold">
              {isPlaying ? 'Pause' : 'Play'}
            </span>
          </div>
        </Button>

        <Button
          onClick={onStop}
          variant="secondary"
          size="xl"
          touchTarget="xl"
          className="flex-1"
          aria-label="Stop audio playback and reset to beginning"
          aria-describedby="stop-hint"
          disabled={isLoading}
        >
          <div className="flex items-center justify-center gap-2">
            <Square className="w-6 h-6" />
            <span className="text-xl font-semibold">
              Stop
            </span>
          </div>
        </Button>
      </div>

      {/* Enhanced Emergency Stop */}
      <Button
        onClick={handleEmergencyStop}
        variant="danger"
        size="lg"
        touchTarget="lg"
        className="w-full"
        aria-label="Emergency Stop - Immediately stops all audio playback"
        aria-describedby="emergency-stop-hint"
      >
        <div className="flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span className="text-base font-medium">
            Emergency Stop
          </span>
        </div>
      </Button>
      
      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center p-6">
          <div className="w-8 h-8 border-2 border-aqua-calm border-t-transparent rounded-full animate-spin" />
          <p className="text-primary text-text-primary mt-2">Loading...</p>
        </div>
      )}
      
      {/* Loading Progress Bar */}
      {isLoading && loadingProgress > 0 && (
        <div className="w-full bg-bg-interactive/50 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-aqua-calm to-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${loadingProgress}%` }}
          />
        </div>
      )}
      
      {/* Retry Button */}
      {isLoading && retryCount > 0 && onRetry && retryCount < maxRetries && (
        <Button
          onClick={onRetry}
          variant="danger"
          size="sm"
          touchTarget="lg"
          className="w-full mt-4"
          aria-label={`Retry playback (attempt ${retryCount + 1} of ${maxRetries})`}
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="font-medium">
              Retry ({retryCount}/{maxRetries})
            </span>
          </div>
        </Button>
      )}
    </div>
  );
};

export default EnhancedPlaybackControls;