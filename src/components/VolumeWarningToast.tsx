import React, { useEffect, useState } from 'react';

interface VolumeWarningToastProps {
  isVisible: boolean;
  minutesElapsed: number;
  onDismiss: () => void;
  onReduceVolume: () => void;
  autoDismissDelay?: number; // Milliseconds before auto-dismiss (default 30000 = 30 seconds)
}

/**
 * Toast-style warning notification for prolonged high volume playback
 * Appears at bottom center of screen
 * Yellow/orange color scheme to indicate warning
 */
export const VolumeWarningToast: React.FC<VolumeWarningToastProps> = ({
  isVisible,
  minutesElapsed,
  onDismiss,
  onReduceVolume,
  autoDismissDelay = 30000,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle auto-dismiss
  useEffect(() => {
    if (!isVisible) return;

    // Start animation
    setIsAnimating(true);

    // Set up auto-dismiss timer
    const autoDismissTimer = setTimeout(() => {
      handleDismiss();
    }, autoDismissDelay);

    return () => {
      clearTimeout(autoDismissTimer);
    };
  }, [isVisible, autoDismissDelay]);

  const handleDismiss = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onDismiss();
    }, 300); // Wait for fade-out animation
  };

  const handleReduceVolume = () => {
    onReduceVolume();
    handleDismiss();
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-24 left-0 right-0 z-50 px-4 transition-all duration-300 ${
        isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="max-w-md mx-auto bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl shadow-2xl p-5 border-2 border-amber-400">
        {/* Warning Icon and Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-shrink-0 text-3xl" role="img" aria-label="Warning">
            ⚠️
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold text-lg mb-1">
              High Volume Alert
            </h3>
            <p className="text-white/90 text-sm leading-relaxed">
              Volume has been above 50% for <span className="font-bold">{minutesElapsed} minutes</span>.
              Consider reducing to 40-50% (~40-50dB) to protect baby's hearing.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={handleReduceVolume}
            className="flex-1 bg-white text-amber-700 font-bold py-3 px-4 rounded-lg hover:bg-amber-50 active:bg-amber-100 transition-colors touch-target shadow-md"
            aria-label="Reduce volume to 45%"
            style={{ minHeight: '48px' }}
          >
            Reduce to 45%
          </button>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 bg-amber-700/30 text-white font-semibold py-3 px-5 rounded-lg hover:bg-amber-700/40 active:bg-amber-700/50 transition-colors touch-target"
            aria-label="Dismiss warning"
            style={{ minHeight: '48px' }}
          >
            Dismiss
          </button>
        </div>

        {/* Safety Information */}
        <div className="mt-3 pt-3 border-t border-white/20">
          <p className="text-white/80 text-xs text-center">
            💡 AAP recommends keeping baby sleep sounds at or below 50 decibels (optimal: 40-50dB)
          </p>
        </div>

        {/* Auto-dismiss indicator */}
        <div className="mt-2">
          <div className="w-full bg-white/20 rounded-full h-1 overflow-hidden">
            <div
              className="bg-white h-1 rounded-full transition-all"
              style={{
                animation: `shrink ${autoDismissDelay}ms linear`,
                transformOrigin: 'left',
              }}
            />
          </div>
        </div>
      </div>

      {/* Inline animation styles */}
      <style>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
};

export default VolumeWarningToast;
