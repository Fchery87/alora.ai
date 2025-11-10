import { useState, useEffect, useRef, useCallback } from 'react';

interface VolumeMonitorState {
  showAlert: boolean;
  minutesElapsed: number;
  lastAlertTime: number | null;
}

interface UseVolumeMonitorProps {
  volume: number;
  isPlaying: boolean;
  threshold?: number; // Volume threshold (default 60%)
  alertDelay?: number; // Minutes before first alert (default 15)
  reAlertInterval?: number; // Minutes between re-alerts (default 10)
}

interface UseVolumeMonitorReturn {
  showAlert: boolean;
  minutesElapsed: number;
  dismissAlert: () => void;
  resetMonitor: () => void;
}

/**
 * Hook to monitor prolonged high volume playback
 * Alerts after sustained volume above threshold for specified duration
 * Re-alerts periodically if volume remains high
 */
export const useVolumeMonitor = ({
  volume,
  isPlaying,
  threshold = 60,
  alertDelay = 15,
  reAlertInterval = 10,
}: UseVolumeMonitorProps): UseVolumeMonitorReturn => {
  const [state, setState] = useState<VolumeMonitorState>({
    showAlert: false,
    minutesElapsed: 0,
    lastAlertTime: null,
  });

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const accumulatedTimeRef = useRef<number>(0); // Store accumulated time in seconds

  /**
   * Reset the monitoring timer
   */
  const resetMonitor = useCallback(() => {
    startTimeRef.current = null;
    accumulatedTimeRef.current = 0;
    setState({
      showAlert: false,
      minutesElapsed: 0,
      lastAlertTime: null,
    });
  }, []);

  /**
   * Dismiss the current alert
   */
  const dismissAlert = useCallback(() => {
    setState(prev => ({
      ...prev,
      showAlert: false,
      lastAlertTime: Date.now(),
    }));
  }, []);

  /**
   * Main monitoring effect
   */
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Reset if not playing
    if (!isPlaying) {
      resetMonitor();
      return;
    }

    // Reset if volume is below threshold
    if (volume < threshold) {
      resetMonitor();
      return;
    }

    // Start monitoring if volume is above threshold and playing
    if (volume >= threshold && isPlaying) {
      // Initialize start time if not set
      if (startTimeRef.current === null) {
        startTimeRef.current = Date.now();
      }

      // Set up interval to check every minute (60 seconds)
      intervalRef.current = window.setInterval(() => {
        if (startTimeRef.current === null) return;

        // Calculate total elapsed time in seconds
        const currentTime = Date.now();
        const elapsedSeconds = Math.floor((currentTime - startTimeRef.current) / 1000) + accumulatedTimeRef.current;
        const elapsedMinutes = Math.floor(elapsedSeconds / 60);

        setState(prev => {
          const newState = { ...prev, minutesElapsed: elapsedMinutes };

          // Check if we should show an alert
          const shouldShowFirstAlert = elapsedMinutes >= alertDelay && prev.lastAlertTime === null;
          const shouldShowReAlert = 
            prev.lastAlertTime !== null && 
            elapsedMinutes >= alertDelay &&
            Math.floor((currentTime - prev.lastAlertTime) / 1000 / 60) >= reAlertInterval;

          if (shouldShowFirstAlert || shouldShowReAlert) {
            newState.showAlert = true;
          }

          return newState;
        });
      }, 60000); // Check every 60 seconds (1 minute)

      // Also do an immediate check
      const currentTime = Date.now();
      const elapsedSeconds = Math.floor((currentTime - startTimeRef.current) / 1000) + accumulatedTimeRef.current;
      const elapsedMinutes = Math.floor(elapsedSeconds / 60);

      setState(prev => {
        const newState = { ...prev, minutesElapsed: elapsedMinutes };

        // Check if we should show an alert
        const shouldShowFirstAlert = elapsedMinutes >= alertDelay && prev.lastAlertTime === null;
        const shouldShowReAlert = 
          prev.lastAlertTime !== null && 
          elapsedMinutes >= alertDelay &&
          Math.floor((currentTime - prev.lastAlertTime) / 1000 / 60) >= reAlertInterval;

        if (shouldShowFirstAlert || shouldShowReAlert) {
          newState.showAlert = true;
        }

        return newState;
      });
    }

    // Cleanup
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [volume, isPlaying, threshold, alertDelay, reAlertInterval, resetMonitor]);

  return {
    showAlert: state.showAlert,
    minutesElapsed: state.minutesElapsed,
    dismissAlert,
    resetMonitor,
  };
};
