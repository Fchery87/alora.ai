import React, { useEffect, useState } from 'react';
import { TimerOption } from '../types/audio';
import CustomTimerDialog from './CustomTimerDialog';

interface TimerControlProps {
  timer: TimerOption;
  timeRemaining: number | null;
  isFadingOut?: boolean;
  onTimerChange: (timer: TimerOption) => void;
}

const TimerControl: React.FC<TimerControlProps> = ({ 
  timer, 
  timeRemaining,
  isFadingOut = false,
  onTimerChange 
}) => {
  const [lastAnnouncedTimer, setLastAnnouncedTimer] = useState<TimerOption | null>(null);
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const [showEndTime, setShowEndTime] = useState<boolean>(false);
  
  const formatTimeDisplay = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const formatTimeRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const getEndTime = (): string => {
    if (timeRemaining === null) return '';
    const now = new Date();
    const endDate = new Date(now.getTime() + timeRemaining * 1000);
    const hours = endDate.getHours();
    const mins = endDate.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${ampm}`;
  };
  
  const getTotalSeconds = (): number => {
    if (timer === 'continuous' || timer === null) return 0;
    return timer * 60;
  };
  
  const getProgressPercentage = (): number => {
    if (timeRemaining === null || timer === 'continuous') return 0;
    const total = getTotalSeconds();
    if (total === 0) return 0;
    return (timeRemaining / total) * 100;
  };
  
  const getProgressColor = (): string => {
    if (isFadingOut) return '#fb923c'; // Orange for fading out
    return '#3b82f6'; // Blue for normal
  };
  
  const options = [
    { value: 15, label: '15m', description: '15 minutes' },
    { value: 30, label: '30m', description: '30 minutes' },
    { value: 60, label: '60m', description: '60 minutes' },
    { value: 'continuous', label: '∞', description: 'Continuous playback' }
  ];

  const getTimerLabel = (timerValue: TimerOption) => {
    const option = options.find(opt => opt.value === timerValue);
    if (option) return option.description;
    // Handle custom timer values
    if (typeof timerValue === 'number') {
      return `${timerValue} minutes`;
    }
    return 'Unknown timer';
  };
  
  const handleCustomTimer = (minutes: number) => {
    onTimerChange(minutes);
    setIsCustomDialogOpen(false);
  };
  
  // Toggle between time remaining and end time
  const handleCountdownClick = () => {
    setShowEndTime(prev => !prev);
  };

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
  }, [timer, lastAnnouncedTimer]);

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
  
  // Circular progress ring component
  const CircularProgress = () => {
    const size = 200;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = getProgressPercentage();
    const offset = circumference - (progress / 100) * circumference;
    
    return (
      <svg 
        width={size} 
        height={size} 
        className="transform -rotate-90"
        aria-hidden="true"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1f2937"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getProgressColor()}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1s linear, stroke 0.3s ease'
          }}
        />
      </svg>
    );
  };
  
  return (
    <section className="text-center" aria-labelledby="timer-heading">
      <h2 id="timer-heading" className="sr-only">Timer Control</h2>
      
      <p className="text-sm text-neutral-400 mb-4 font-medium">Auto-stop</p>
      
      <div 
        className="flex bg-background-interactive rounded-xl p-1 max-w-lg mx-auto"
        role="radiogroup"
        aria-label="Select timer duration"
      >
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onTimerChange(option.value as TimerOption)}
            className={`flex-1 touch-target-min py-4 px-3 rounded-lg font-montserrat-light font-semibold text-base transition-all duration-250 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-interactive ${
              timer === option.value
                ? 'bg-primary-500 text-neutral-50 shadow-buttonActive'
                : 'text-neutral-400 hover:text-neutral-100'
            }`}
            role="radio"
            aria-checked={timer === option.value}
            aria-labelledby={`timer-option-${option.value}`}
            tabIndex={timer === option.value ? 0 : -1}
          >
            <span id={`timer-option-${option.value}`}>
              {option.label}
            </span>
          </button>
        ))}
        
        <button
          onClick={() => setIsCustomDialogOpen(true)}
          className={`flex-1 touch-target-min py-4 px-3 rounded-lg font-montserrat-light font-semibold text-base transition-all duration-250 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-interactive ${
            typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60
              ? 'bg-primary-500 text-neutral-50 shadow-buttonActive'
              : 'text-neutral-400 hover:text-neutral-100'
          }`}
          role="radio"
          aria-checked={typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60}
          aria-label="Custom timer duration"
          tabIndex={typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60 ? 0 : -1}
        >
          {typeof timer === 'number' && timer !== 15 && timer !== 30 && timer !== 60 
            ? `${timer}m` 
            : 'Custom'}
        </button>
      </div>
      
      {/* Live regions for announcements */}
      <div id="timer-announcements" className="sr-only" role="status" aria-live="polite"></div>
      <div id="time-remaining-announcements" className="sr-only" role="status" aria-live="polite"></div>
      
      {/* Enhanced Countdown Display with Circular Progress */}
      {timeRemaining !== null && timer !== 'continuous' && (
        <div className="mt-6 relative flex flex-col items-center">
          {/* Circular Progress Ring */}
          <div className="relative">
            <CircularProgress />
            
            {/* Countdown Display - Centered in the ring */}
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
                className="text-4xl font-bold text-neutral-100 font-mono tracking-tight"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {showEndTime ? getEndTime() : formatTimeDisplay(timeRemaining)}
              </div>
              <div className="text-xs text-neutral-400 mt-1">
                {showEndTime ? 'Ends at' : 'Remaining'}
              </div>
            </div>
          </div>
          
          {/* Fading Out Indicator */}
          {isFadingOut && (
            <div 
              className="mt-4 px-4 py-2 bg-orange-500/20 border border-orange-500/50 rounded-lg"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2 text-orange-400 text-sm font-medium">
                <svg 
                  className="w-4 h-4 animate-pulse" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                <span>Fading Out...</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      <CustomTimerDialog
        isOpen={isCustomDialogOpen}
        onClose={() => setIsCustomDialogOpen(false)}
        onConfirm={handleCustomTimer}
      />
    </section>
  );
};

export default TimerControl;
