import { useState, useEffect, useCallback, useRef } from 'react';

interface GestureState {
  isActive: boolean;
  volumeDelta: number;
  showIndicator: boolean;
}

interface UseGestureControlsOptions {
  enabled: boolean;
  onVolumeChange: (delta: number) => void;
  minSwipeDistance?: number;
  volumeStep?: number;
}

export function useGestureControls({
  enabled,
  onVolumeChange,
  minSwipeDistance = 50,
  volumeStep = 5,
}: UseGestureControlsOptions) {
  const [gestureState, setGestureState] = useState<GestureState>({
    isActive: false,
    volumeDelta: 0,
    showIndicator: false,
  });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastVolumeChangeRef = useRef<number>(0);

  // Haptic feedback helper
  const triggerHaptic = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }, []);

  // Auto-hide indicator after 2 seconds of inactivity
  const scheduleHideIndicator = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }

    hideTimeoutRef.current = setTimeout(() => {
      setGestureState((prev) => ({
        ...prev,
        showIndicator: false,
        volumeDelta: 0,
      }));
    }, 2000);
  }, []);

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (!enabled) return;

      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
      };

      setGestureState((prev) => ({
        ...prev,
        isActive: true,
      }));
    },
    [enabled]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!enabled || !touchStartRef.current) return;

      const touch = e.touches[0];
      const deltaY = touchStartRef.current.y - touch.clientY;
      const deltaX = Math.abs(touchStartRef.current.x - touch.clientX);

      // Ignore horizontal swipes (deltaX > deltaY indicates horizontal movement)
      if (deltaX > Math.abs(deltaY)) {
        return;
      }

      // Check if minimum swipe distance is met
      if (Math.abs(deltaY) >= minSwipeDistance) {
        // Calculate number of steps based on distance
        const steps = Math.floor(Math.abs(deltaY) / minSwipeDistance);
        const volumeChange = (deltaY > 0 ? volumeStep : -volumeStep) * steps;

        // Only trigger if this is a new volume change
        if (volumeChange !== lastVolumeChangeRef.current) {
          lastVolumeChangeRef.current = volumeChange;
          onVolumeChange(volumeChange);
          triggerHaptic();

          setGestureState((prev) => ({
            ...prev,
            volumeDelta: volumeChange,
            showIndicator: true,
          }));

          scheduleHideIndicator();

          // Reset touch start for continuous swiping
          touchStartRef.current = {
            x: touch.clientX,
            y: touch.clientY,
          };
        }
      }
    },
    [enabled, minSwipeDistance, volumeStep, onVolumeChange, triggerHaptic, scheduleHideIndicator]
  );

  const handleTouchEnd = useCallback(() => {
    if (!enabled) return;

    touchStartRef.current = null;
    lastVolumeChangeRef.current = 0;

    setGestureState((prev) => ({
      ...prev,
      isActive: false,
    }));

    // Keep indicator visible for 2 seconds after touch ends
    if (gestureState.showIndicator) {
      scheduleHideIndicator();
    }
  }, [enabled, gestureState.showIndicator, scheduleHideIndicator]);

  useEffect(() => {
    if (!enabled) {
      // Clean up if disabled
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      setGestureState({
        isActive: false,
        volumeDelta: 0,
        showIndicator: false,
      });
      return;
    }

    // Add touch event listeners
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);

      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, [enabled, handleTouchStart, handleTouchMove, handleTouchEnd]);

  return gestureState;
}
