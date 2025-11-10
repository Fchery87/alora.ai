import React, { useState, useCallback, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui';
import { Card } from './ui';

interface EnhancedVolumeSliderProps {
  volume: number;
  onVolumeChange: (volume: number) => void;
  showSafetyIndicator?: boolean;
  showCalibrationButton?: boolean;
  isCalibrated?: boolean;
  onCalibrationToggle?: () => void;
  isLoading?: boolean;
  loadingProgress?: number;
  loadingStage?: 'idle' | 'loading' | 'success' | 'error';
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
}

const EnhancedVolumeSlider: React.FC<EnhancedVolumeSliderProps> = ({
  volume,
  onVolumeChange,
  showSafetyIndicator = true,
  showCalibrationButton = true,
  isCalibrated = false,
  onCalibrationToggle,
  isLoading = false,
  loadingProgress = 0,
  loadingStage = 'idle',
  retryCount = 0,
  maxRetries = 5,
  onRetry
}) => {
  const [showVolumeToast, setShowVolumeToast] = useState(false);
  const [currentVolume, setCurrentVolume] = useState(volume);
  
  // Simple volume status logic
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
  
  // Handle volume change with haptic feedback
  const handleVolumeChange = useCallback((newVolume: number) => {
    setCurrentVolume(newVolume);
    
    // Haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      if (newVolume > 70) {
        // Danger zone - stronger vibration
        navigator.vibrate([10, 50, 10]);
      } else if (newVolume > 60) {
        // Caution zone - medium vibration
        navigator.vibrate([10, 30, 10]);
      } else {
        // Safe zone - light vibration
        navigator.vibrate(10);
      }
    }
    
    onVolumeChange(newVolume);
    
    // Show volume toast
    setShowVolumeToast(true);
    setTimeout(() => setShowVolumeToast(false), 1500);
  }, [onVolumeChange]);
  
  return (
    <Card variant="calm" aria-labelledby="volume-heading" role="region" aria-live="polite">
      <h2 id="volume-heading" className="text-heading text-text-primary mb-6 text-center">
        Volume Control
      </h2>
      
      <div className="space-y-6">
        {/* Enhanced Volume Slider */}
        <div className="relative">
          <input
            type="range"
            min="0"
            max="100"
            value={currentVolume}
            onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
            className="w-full h-6 bg-bg-interactive rounded-full appearance-none cursor-pointer slider touch-target-lg"
            style={{
              background: `linear-gradient(to right, var(--aqua-calm) 0%, var(--aqua-calm) ${currentVolume}%, var(--bg-interactive) ${currentVolume}%, var(--bg-interactive) 100%)`
            }}
            aria-label={`Volume: ${currentVolume} percent`}
            aria-describedby="volume-description"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={currentVolume}
            aria-valuetext={`${currentVolume} percent, ${getVolumeStatus()}`}
            aria-disabled={isLoading}
            disabled={isLoading}
          />
          
          {/* Enhanced Volume Display */}
          <div className="flex justify-between text-caption text-text-secondary mt-4">
            <span aria-label="Minimum volume">0%</span>
            <span className="text-hero text-text-primary font-bold" aria-live="polite">{currentVolume}</span>
            <span aria-label="Maximum volume">100%</span>
          </div>
        </div>
        
        {/* Enhanced Safety Indicator */}
      {showSafetyIndicator && (
        <div id="volume-description" className="flex items-center gap-3 p-4 bg-bg-interactive/50 rounded-xl">
          <div className="w-8 h-8 rounded-full flex items-center justify-center">
            {getVolumeStatus() === 'Safe' ? (
              <Volume2 className="w-5 h-5 text-soft-green-mist" aria-hidden="true" />
            ) : getVolumeStatus() === 'Caution' ? (
              <Volume2 className="w-5 h-5 text-amber-glow" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-rose-blush" aria-hidden="true" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-primary text-text-primary font-semibold">
              {getVolumeStatus()}
            </p>
            <p className="text-caption text-text-secondary mt-1">
              {getVolumeDescription()}
            </p>
          </div>
        </div>
      )}
        
        {/* Enhanced Calibration Button */}
        {showCalibrationButton && onCalibrationToggle && (
          <Button
            onClick={onCalibrationToggle}
            variant="secondary"
            size="lg"
            touchTarget="lg"
            className="w-full"
            aria-label={isCalibrated ? "Recalibrate device" : "Calibrate device for accurate decibel levels"}
            aria-describedby="calibration-description"
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5 text-aqua-calm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="text-primary font-medium">
                {isCalibrated ? 'Recalibrate' : 'Calibrate'}
              </span>
            </div>
            <p id="calibration-description" className="text-caption text-text-secondary mt-1">
              {isCalibrated 
                ? 'Device calibrated. Recalibrate if volume seems inaccurate.'
                : 'Calibrate your device for accurate decibel levels.'
              }
            </p>
          </Button>
        )}
        
        {/* Enhanced Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center p-6">
            <div className="w-8 h-8 border-2 border-aqua-calm border-t-transparent rounded-full animate-spin" />
            <p className="text-primary text-text-primary mt-2">Calibrating...</p>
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
            aria-label={`Retry calibration (attempt ${retryCount + 1} of ${maxRetries})`}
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
    </Card>
  );
};

export default EnhancedVolumeSlider;