import React, { useEffect, useRef } from 'react';
import { Heart, AlertTriangle } from 'lucide-react';

interface ColicModeButtonProps {
  isActive: boolean;
  onClick: () => void;
}

const ColicModeButton: React.FC<ColicModeButtonProps> = ({ isActive, onClick }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const previousState = useRef(isActive);

  // Announce state changes to screen readers
  useEffect(() => {
    if (previousState.current !== isActive && buttonRef.current) {
      const message = isActive 
        ? 'Colic mode activated. Volume ramping and shushing enabled. Tap to stop.' 
        : 'Colic mode deactivated. Tap to activate.';
      
      // Update aria-live region
      const liveRegion = document.getElementById('colic-mode-announcement');
      if (liveRegion) {
        liveRegion.textContent = message;
        setTimeout(() => {
          if (liveRegion) liveRegion.textContent = '';
        }, 3000);
      }
      
      previousState.current = isActive;
    }
  }, [isActive]);

  const handleClick = () => {
    // Pre-announce the action
    const actionMessage = isActive ? 'Stopping colic mode' : 'Activating colic mode';
    const liveRegion = document.getElementById('colic-mode-announcement');
    if (liveRegion) {
      liveRegion.textContent = actionMessage;
    }
    onClick();
  };

  const getButtonLabel = () => {
    return isActive ? 'Colic Mode Active' : 'Colic Soothe Mode';
  };

  const getButtonDescription = () => {
    return isActive 
      ? 'Tap to stop colic mode and return to normal playback'
      : 'Tap to activate colic mode with volume ramping and shushing sounds';
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={handleClick}
        className={`w-full h-16 rounded-xl font-display font-bold text-lg flex items-center justify-center gap-3 transition-all duration-400 shadow-button focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-semantic-danger ${
          isActive
            ? 'bg-semantic-danger shadow-buttonActive scale-95'
            : 'bg-gradient-to-r from-semantic-danger/80 to-semantic-danger border-2 border-neutral-50/20 hover:shadow-buttonActive animate-gentle-bounce'
        }`}
        aria-pressed={isActive}
        aria-describedby="colic-mode-description colic-mode-warning"
        role="switch"
      >
        <Heart 
          className={`w-6 h-6 ${isActive ? 'animate-pulse' : ''}`}
          aria-hidden="true"
        />
        <div className="text-left">
          <div className="text-white" aria-hidden="true">{getButtonLabel()}</div>
          <div className="text-xs text-white/70 font-medium" aria-hidden="true">
            {isActive ? 'Tap to stop' : 'Volume ramping + shush'}
          </div>
        </div>
        {!isActive && (
          <AlertTriangle className="w-5 h-5 text-white/80" aria-hidden="true" />
        )}
      </button>
      
      {/* Hidden description for screen readers */}
      <div id="colic-mode-description" className="sr-only">
        {getButtonDescription()}
      </div>
      
      {!isActive && (
        <div id="colic-mode-warning" className="sr-only" role="alert">
          Warning: Colic mode uses volume ramping which starts quiet and gradually increases. Monitor baby closely.
        </div>
      )}
      
      {/* Live region for announcements */}
      <div 
        id="colic-mode-announcement" 
        className="sr-only" 
        role="status" 
        aria-live="polite"
        aria-atomic="true"
      ></div>
    </>
  );
};

export default ColicModeButton;
