import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';
import { CircleSkeleton, TextBlockSkeleton, Skeleton } from './LoadingSkeleton';
import { VOLUME_ZONES } from '../types/audio';

interface VolumeSliderProps {
  volume: number;
  onVolumeChange: (volume: number) => void;
  getVolumeColor: (volume: number) => string;
  isLoading?: boolean;
  isLoadingAudio?: boolean;
  connectionStatus?: 'online' | 'offline';
  offlineMode?: boolean;
  maxVolumeForAge?: number;
  recommendedVolumeForAge?: number;
  babyAge?: string;
}

const VolumeSlider: React.FC<VolumeSliderProps> = ({ 
  volume, 
  onVolumeChange, 
  getVolumeColor,
  isLoading = false,
  isLoadingAudio = false,
  connectionStatus = 'online',
  offlineMode = false,
  maxVolumeForAge = 70,
  recommendedVolumeForAge = 45,
  babyAge = 'not-specified'
}) => {
  const sliderRef = useRef<HTMLInputElement>(null);
  const [announcement, setAnnouncement] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [localVolume, setLocalVolume] = useState(volume);
  const isDangerZone = volume > maxVolumeForAge;
  const SAFE_VOLUME_LIMIT = maxVolumeForAge;
  
  // Keep local volume in sync with prop but avoid resetting during user interaction
  useEffect(() => {
    // Only update local state if not currently dragging and volume actually changed
    if (!isDragging && volume !== localVolume) {
      setLocalVolume(volume);
    }
  }, [volume, localVolume, isDragging]);

  // Reset drag state when interaction ends
  useEffect(() => {
    if (!isDragging) {
      // Sync local volume with prop after dragging ends
      if (volume !== localVolume) {
        setLocalVolume(volume);
      }
    }
  }, [isDragging, volume, localVolume]);
  
  // Announce volume changes to screen readers
  useEffect(() => {
    if (announcement) {
      const timer = setTimeout(() => setAnnouncement(''), 1000);
      return () => clearTimeout(timer);
    }
  }, [announcement]);
  
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setLocalVolume(newVolume); // Update local state immediately
    onVolumeChange(newVolume);
    setAnnouncement(`Volume set to ${newVolume} decibels`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentValue = parseInt(e.currentTarget.value);
    let newVolume = currentValue;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        // Trigger warning if already at max
        if (currentValue >= SAFE_VOLUME_LIMIT) {
          setShowLimitWarning(true);
          e.preventDefault();
          return;
        }
        newVolume = Math.min(currentValue + 5, SAFE_VOLUME_LIMIT);
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        newVolume = Math.max(currentValue - 5, 0);
        break;
      case 'Home':
        newVolume = 0;
        break;
      case 'End':
        newVolume = SAFE_VOLUME_LIMIT;
        break;
      default:
        return;
    }
    
    e.preventDefault();
    e.currentTarget.value = newVolume.toString();
    onVolumeChange(newVolume);
    setAnnouncement(`Volume set to ${newVolume} decibels`);
  };

  const getVolumeStatus = () => {
    if (volume < 60) return 'Safe';
    if (volume < 70) return 'Caution';
    return 'Danger';
  };

  const getVolumeDescription = () => {
    const status = getVolumeStatus();
    const descriptions = {
      'Safe': 'Safe volume level for baby (AAP Recommended)',
      'Caution': 'Caution: Monitor volume level',
      'Danger': 'Danger: High volume may harm baby\'s hearing'
    };
    return descriptions[status as keyof typeof descriptions];
  };
  
  // Show warning and hide after 3 seconds
  useEffect(() => {
    if (showLimitWarning) {
      const timer = setTimeout(() => setShowLimitWarning(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showLimitWarning]);
  
  return (
    <section className="mb-8" aria-labelledby="volume-control-heading">
      <h2 id="volume-control-heading" className="sr-only">Volume Control</h2>
      
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-3 mb-3">
          {isLoading || isLoadingAudio ? (
            <div className="flex items-center gap-3">
              <CircleSkeleton size="lg" />
              <Skeleton className="h-10 w-16 rounded" animated />
              <span className="text-xl text-text-secondary font-medium">dB</span>
            </div>
          ) : (
            <>
              <span 
                className={`text-4xl font-display font-bold transition-all duration-300 ${
                  isDangerZone ? 'text-status-danger glow' : 'text-cloud-whisper'
                }`}
                aria-label={`Current volume: ${volume} decibels`}
              >
                {volume}
              </span>
              <span className="text-xl text-text-secondary font-medium">dB</span>
              {isDangerZone && (
                <AlertTriangle 
                  className="w-6 h-6 text-status-danger animate-pulse-gentle" 
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </div>

        {/* Connection status indicator */}
        {isLoadingAudio && (
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'online' ? 'bg-primary-500 animate-pulse' : 'bg-status-danger animate-pulse'
            }`} />
            <span className="text-xs text-neutral-400">
              {connectionStatus === 'online' ? 'Loading audio...' : 'No connection'}
            </span>
          </div>
        )}
        <div 
          role="status" 
          aria-live="polite" 
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </div>
        {/* Zone Status Labels */}
        {volume < 60 && (
          <p className="text-xs text-soft-green-mist font-medium bg-soft-green-mist/10 px-3 py-1 rounded-full inline-block border border-soft-green-mist/20">
            ✓ Safe Zone (AAP Recommended)
          </p>
        )}
        {volume >= 60 && volume < 70 && (
          <p className="text-xs text-amber-glow font-medium bg-amber-glow/10 px-3 py-1 rounded-full inline-block border border-amber-glow/20">
            ⚠️ Caution Zone
          </p>
        )}
        {volume >= 70 && (
          <p 
            className="text-xs text-status-danger font-medium bg-status-danger/10 px-3 py-1 rounded-full inline-block border border-status-danger/20"
            role="alert"
            aria-live="assertive"
          >
            🚨 Danger: High volume may harm baby's hearing
          </p>
        )}
      </div>
      
      <div className="relative">
        {/* Volume zones background - Using proper VOLUME_ZONES */}
        <div className="absolute inset-0 flex rounded-full overflow-hidden" aria-hidden="true">
          {/* Safe zone (0-60) - Green */}
          <div 
            className="h-4 rounded-l-full"
            style={{ 
              width: '60%', // 0-60 = 60% of the slider
              backgroundColor: `${VOLUME_ZONES[0].color}40` // 25% opacity
            }}
          />
          {/* Caution zone (60-70) - Yellow */}
          <div 
            className="h-4"
            style={{ 
              width: '10%', // 60-70 = 10% of the slider
              backgroundColor: `${VOLUME_ZONES[1].color}40` // 25% opacity
            }}
          />
          {/* Danger zone (70-100) - Red */}
          <div 
            className="h-4 rounded-r-full"
            style={{ 
              width: '30%', // 70-100 = 30% of the slider
              backgroundColor: `${VOLUME_ZONES[2].color}20` // 12.5% opacity
            }}
          />
        </div>
        
        {/* Zone markers */}
        <div 
          className="absolute top-0 h-4 w-1 bg-amber-glow/60 rounded-full" 
          style={{ left: `${(60 / 100) * 100}%` }} // 60/100 = 60%
          aria-hidden="true"
          title="60dB - AAP Recommended Limit"
        />
        <div 
          className="absolute top-0 h-4 w-1 bg-status-danger/60 rounded-full" 
          style={{ left: `${(70 / 100) * 100}%` }} // 70/100 = 70%
          aria-hidden="true"
          title="70dB - Danger Zone"
        />
        
        {/* Accessible Slider */}
        <input
          ref={sliderRef}
          type="range"
          min="0"
          max="100"
          step="1"
          value={localVolume}
          onChange={handleSliderChange}
          onKeyDown={handleKeyDown}
          onMouseDown={() => !isLoading && setIsDragging(true)}
          onMouseUp={() => {
            setIsDragging(false);
            // Show warning if user dragged to max
            if (volume >= SAFE_VOLUME_LIMIT) {
              setShowLimitWarning(true);
            }
          }}
          onTouchStart={() => !isLoading && setIsDragging(true)}
          onTouchEnd={() => {
            setIsDragging(false);
            // Show warning if user dragged to max
            if (volume >= SAFE_VOLUME_LIMIT) {
              setShowLimitWarning(true);
            }
          }}
          disabled={isLoading}
          className={`w-full bg-transparent rounded-full appearance-none cursor-pointer slider relative z-10 ${
            isLoading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          style={{
            background: 'transparent',
          }}
          role="slider"
          aria-label="Volume control"
          aria-valuenow={volume}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${isLoading ? 'Loading' : volume} decibels, ${getVolumeStatus()}`}
          aria-describedby="volume-description"
          aria-orientation="horizontal"
          aria-disabled={isLoading}
        />
        
        {/* Loading overlay for slider */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background-elevated/80 rounded-full">
            <LoadingSpinner size="sm" />
          </div>
        )}
        
        {/* Hidden description for screen readers */}
        <div id="volume-description" className="sr-only">
          {getVolumeDescription()}
        </div>
      </div>
      
      <div className="flex justify-between text-xs text-text-secondary mt-3">
        <span className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-soft-green-mist" aria-hidden="true"></div>
          <span>Safe (0-60 dB)</span>
        </span>
        <span className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-amber-glow" aria-hidden="true"></div>
          <span>Caution (60-70 dB)</span>
        </span>
        <span className="flex items-center gap-1 text-soft-green-mist font-medium">
          <span>✓ AAP Recommended ≤60dB</span>
        </span>
      </div>
      
      {/* Volume limit warning toast */}
      {showLimitWarning && (
        <div 
          className="mt-3 p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg text-center animate-pulse-gentle"
          role="alert"
          aria-live="assertive"
        >
          <p className="text-sm font-medium text-amber-300">
            🔒 Volume limited to 70% for baby safety
          </p>
        </div>
      )}
    </section>
  );
};

export default VolumeSlider;
