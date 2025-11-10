import React, { useEffect, useState, useCallback } from 'react';
import { TimerOption } from '../types/audio';
import { Button } from './ui';
import { Card } from './ui';

interface EnhancedTimerControlProps {
  timer: TimerOption;
  timeRemaining: number | null;
  isFadingOut?: boolean;
  onTimerChange: (timer: TimerOption) => void;
  isLoading?: boolean;
  loadingProgress?: number;
  loadingStage?: 'idle' | 'loading' | 'success' | 'error';
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
}

const EnhancedTimerControl: React.FC<EnhancedTimerControlProps> = ({ 
  timer, 
  timeRemaining,
  isFadingOut = false,
  onTimerChange,
  isLoading = false,
  loadingProgress = 0,
  loadingStage = 'idle',
  retryCount = 0,
  maxRetries = 5,
  onRetry
}) => {
  const [lastAnnouncedTimer, setLastAnnouncedTimer] = useState<TimerOption | null>(null);
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const [showEndTime, setShowEndTime] = useState<boolean>(false);
  const [currentVolume, setCurrentVolume] = useState(50);
  
  const formatTimeDisplay = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);
  
  const formatTimeRemaining = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);
  
  const getEndTime = useCallback((): string => {
    if (timeRemaining === null) return '';
    const now = new Date();
    const endDate = new Date(now.getTime() + timeRemaining * 1000);
    const hours = endDate.getHours();
    const mins = endDate.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${ampm}`;
  }, [timeRemaining]);
  
  const getTotalSeconds = useCallback((): number => {
    if (timer === 'continuous' || timer === null) return 0;
    return timer * 60;
  }, [timer]);
  
  const getProgressPercentage = useCallback((): number => {
    if (timeRemaining === null || timer === 'continuous') return 0;
    const total = getTotalSeconds();
    if (total === 0) return 0;
    return (timeRemaining / total) * 100;
  }, [timer, timeRemaining, getTotalSeconds]);
  
  const getProgressColor = useCallback((): string => {
    if (isFadingOut) return '#fb923c'; // Orange for fading out
    return '#3b82f6'; // Blue for normal
  }, [isFadingOut]);
  
  const options = [
    { value: 15, label: '15m', description: '15 minutes' },
    { value: 30, label: '30m', description: '30 minutes' },
    { value: 60, label: '60m', description: '60 minutes' },
    { value: 'continuous', label: '∞', description: 'Continuous playback' }
  ];
  
  const getTimerLabel = useCallback((timerValue: TimerOption) => {
    const option = options.find(opt => opt.value === timerValue);
    if (option) return option.description;
    // Handle custom timer values
    if (typeof timerValue === 'number') {
      return `${timerValue} minutes`;
    }
    return 'Unknown timer';
  }, []);
  
  const handleCustomTimer = useCallback((minutes: number) => {
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate([10, 30, 10]);
    }
    
    onTimerChange(minutes);
    setIsCustomDialogOpen(false);
  }, [onTimerChange]);
  
  // Toggle between time remaining and end time
  const handleCountdownClick = useCallback(() => {
    setShowEndTime(prev => !prev);
  }, []);
  
  // Announce timer changes
  useEffect(() => {
    if (timer !== lastAnnouncedTimer) {
      const timerLabel = getTimerLabel(timer);
      const announcement = `Timer set to ${timerLabel}`;
      
      // Create a live region for announcements
      const liveRegion = document.getElementById('timer-announcements');
      if (liveRegion) {
        liveRegion.textContent = announcement;
        setTimeout(() => {
          if (liveRegion) liveRegion.textContent = '';
        }, 1000);
      }
      
      setLastAnnouncedTimer(timer);
    }
  }, [timer, lastAnnouncedTimer, getTimerLabel]);
  
  // Announce time remaining changes
  useEffect(() => {
    if (timeRemaining !== null) {
      const minutes = Math.floor(timeRemaining / 60);
      const seconds = timeRemaining % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      const announcement = `${timeString} remaining`;
      
      const liveRegion = document.getElementById('time-remaining-announcements');
      if (liveRegion) {
        liveRegion.textContent = announcement;
        setTimeout(() => {
          if (liveRegion) liveRegion.textContent = '';
        }, 1000);
      }
    }
  }, [timeRemaining]);
  
  return (
    <Card variant="calm" role="region" aria-labelledby="timer-heading">
      <div className="flex flex-col gap-6">
        <h2 id="timer-heading" className="text-heading text-text-primary mb-6 text-center">
          Sleep Timer
        </h2>
        
        {/* Enhanced Timer Options */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-center mb-4">
            <p className="text-caption text-text-secondary font-medium">Auto-stop</p>
          </div>

          <div
            className="flex gap-1 bg-bg-interactive rounded-xl p-1.5 w-full"
            role="radiogroup"
            aria-label="Select timer duration"
          >
            {options.map((option) => (
              <Button
                key={option.value}
                onClick={() => onTimerChange(option.value as TimerOption)}
                variant={timer === option.value ? "primary" : "secondary"}
                size="md"
                touchTarget="md"
                className="flex-1 px-2 py-2 text-sm min-w-0 whitespace-nowrap"
                role="radio"
                aria-checked={timer === option.value}
                aria-labelledby={`timer-option-${option.value}`}
              >
                <span id={`timer-option-${option.value}`} className="font-medium">
                  {option.label}
                </span>
              </Button>
            ))}

            <Button
              onClick={() => setIsCustomDialogOpen(true)}
              variant="secondary"
              size="md"
              touchTarget="md"
              className="flex-1 px-2 py-2 text-sm min-w-0 whitespace-nowrap"
              role="radio"
              aria-checked={typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60}
              aria-label="Custom timer duration"
            >
              <span className="font-medium">
                {typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60
                  ? `${timer}m`
                  : 'Custom'}
              </span>
            </Button>
          </div>
        </div>
        
        {/* Enhanced Countdown Display */}
        {timeRemaining !== null && timer !== 'continuous' && (
          <div className="mt-6 relative flex flex-col items-center">
            {/* Circular Progress Ring */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-bg-interactive/30">
                {/* Background circle */}
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    backgroundColor: '#1f2937' // Dark background
                  }}
                />
                
                {/* Progress circle */}
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{
                    width: 'calc(100% - 16px)',
                    height: 'calc(100% - 16px)',
                    left: '8px',
                    top: '8px'
                  }}
                >
                  <div 
                    className="w-full h-full rounded-full"
                    style={{
                      background: `conic-gradient(from 0deg, ${getProgressColor()} 0deg, ${getProgressColor()} ${getProgressPercentage() * 3.6}deg, #1f2937 ${getProgressPercentage() * 3.6}deg, #1f2937 360deg)`,
                      transition: 'background 1s linear'
                    }}
                  />
                </div>
              </div>
              
              {/* Progress percentage in center */}
              <div 
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer select-none"
                onClick={handleCountdownClick}
                role="button"
                tabIndex={0}
                aria-label={showEndTime ? `Ends at ${getEndTime()}, tap to show time remaining` : `Time remaining: ${formatTimeDisplay(timeRemaining)}, tap to show end time`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCountdownClick();
                  }
                }}
              >
                <div 
                  className="text-hero text-text-primary font-bold"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {showEndTime ? getEndTime() : formatTimeDisplay(timeRemaining)}
                </div>
                <div className="text-caption text-text-secondary mt-1">
                  {showEndTime ? 'Ends at' : 'Remaining'}
                </div>
              </div>
            </div>
            
            {/* Fading Out Indicator */}
            {isFadingOut && (
              <div 
                className="mt-4 px-4 py-2 bg-amber-500/20 border border-amber-500/40 rounded-xl"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 text-amber-400 text-sm font-medium">
                  <svg 
                    className="w-4 h-4 animate-pulse" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2z" clipRule="evenodd" />
                  </svg>
                  <span>Fading Out...</span>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Enhanced Loading State */}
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
            aria-label={`Retry timer (attempt ${retryCount + 1} of ${maxRetries})`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5a1 1 0 011 1h16a1 1 0 011-1V4a1 1 0 011-1zm0 6l4 4m0 0l6 6m0 0" />
              </svg>
              <span className="text-primary font-medium">
                Retry ({retryCount}/{maxRetries})
              </span>
            </div>
          </Button>
        )}
      </div>
      
      {/* Live regions for announcements */}
      <div className="sr-only" role="status" aria-live="polite"></div>
      <div className="sr-only" role="status" aria-live="polite"></div>
    </Card>
  );
};

export default EnhancedTimerControl;