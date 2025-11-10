import { useState, useCallback, useRef, useEffect } from 'react';

export type ColicPhase = 'idle' | 'getting-attention' | 'calming' | 'soothing' | 'complete';

export interface ColicSootheState {
  isActive: boolean;
  phase: ColicPhase;
  currentVolume: number;
  progress: number; // 0-100
  timeElapsed: number; // seconds
  timeRemaining: number; // seconds
}

interface UseColicSootheProps {
  onVolumeChange: (volume: number) => void;
  currentVolume: number;
}

const PHASE_DURATIONS = {
  'getting-attention': 45, // 45 seconds at safe attention level
  'calming': 150, // 2.5 minutes ramping down
  'soothing': 150, // 2.5 minutes final ramp to 40dB
} as const;

const VOLUME_LEVELS = {
  ATTENTION: 50, // Maximum safe level (AAP compliant)
  CALMING: 45,   // Safer level for calming
  SAFE: 40,      // Optimal safe level for sleep
} as const;

export const useColicSoothe = ({ onVolumeChange, currentVolume }: UseColicSootheProps) => {
  const [state, setState] = useState<ColicSootheState>({
    isActive: false,
    phase: 'idle',
    currentVolume: currentVolume,
    progress: 0,
    timeElapsed: 0,
    timeRemaining: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startVolumeRef = useRef<number>(currentVolume);

  // Calculate total duration
  const totalDuration = PHASE_DURATIONS['getting-attention'] + 
                        PHASE_DURATIONS['calming'] + 
                        PHASE_DURATIONS['soothing'];

  // Start Colic Soothe Mode
  const startColicSoothe = useCallback(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Store the starting volume for reference
    startVolumeRef.current = currentVolume;

    // Set initial volume to attention level
    onVolumeChange(VOLUME_LEVELS.ATTENTION);

    setState({
      isActive: true,
      phase: 'getting-attention',
      currentVolume: VOLUME_LEVELS.ATTENTION,
      progress: 0,
      timeElapsed: 0,
      timeRemaining: totalDuration,
    });

    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }

    let elapsed = 0;

    // Start the interval timer (updates every second)
    intervalRef.current = setInterval(() => {
      elapsed += 1;

      let newPhase: ColicPhase = 'getting-attention';
      let newVolume: number = VOLUME_LEVELS.ATTENTION;
      const progress = (elapsed / totalDuration) * 100;

      // Phase 1: Getting Attention (0-45s) - Stay at attention level
      if (elapsed <= PHASE_DURATIONS['getting-attention']) {
        newPhase = 'getting-attention';
        newVolume = VOLUME_LEVELS.ATTENTION;
      }
      // Phase 2: Calming (45-195s) - Start ramping down
      else if (elapsed <= PHASE_DURATIONS['getting-attention'] + PHASE_DURATIONS['calming']) {
        newPhase = 'calming';
        const phaseElapsed = elapsed - PHASE_DURATIONS['getting-attention'];
        const phaseDuration = PHASE_DURATIONS['calming'];
        const phaseProgress = phaseElapsed / phaseDuration;
        
        // Ramp from ATTENTION (50) to CALMING (45)
        newVolume = VOLUME_LEVELS.ATTENTION - (VOLUME_LEVELS.ATTENTION - VOLUME_LEVELS.CALMING) * phaseProgress;
      }
      // Phase 3: Soothing (195-345s) - Continue ramping to safe level
      else if (elapsed <= totalDuration) {
        newPhase = 'soothing';
        const phaseElapsed = elapsed - PHASE_DURATIONS['getting-attention'] - PHASE_DURATIONS['calming'];
        const phaseDuration = PHASE_DURATIONS['soothing'];
        const phaseProgress = phaseElapsed / phaseDuration;
        
        // Ramp from CALMING (45) to SAFE (40)
        newVolume = VOLUME_LEVELS.CALMING - (VOLUME_LEVELS.CALMING - VOLUME_LEVELS.SAFE) * phaseProgress;
      }
      // Complete
      else {
        newPhase = 'complete';
        newVolume = VOLUME_LEVELS.SAFE;
        
        // Complete the cycle
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }

        // Haptic feedback for completion
        if ('vibrate' in navigator) {
          navigator.vibrate([100, 50, 100, 50, 100]);
        }
      }

      // Round volume to nearest integer
      newVolume = Math.round(newVolume);

      // Update volume in audio player
      onVolumeChange(newVolume);

      // Update state
      setState({
        isActive: newPhase !== 'complete',
        phase: newPhase,
        currentVolume: newVolume,
        progress: Math.min(progress, 100),
        timeElapsed: elapsed,
        timeRemaining: Math.max(totalDuration - elapsed, 0),
      });
    }, 1000); // Update every second
  }, [currentVolume, onVolumeChange, totalDuration]);

  // Stop Colic Soothe Mode
  const stopColicSoothe = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Return to safe volume
    onVolumeChange(VOLUME_LEVELS.SAFE);

    setState({
      isActive: false,
      phase: 'idle',
      currentVolume: VOLUME_LEVELS.SAFE,
      progress: 0,
      timeElapsed: 0,
      timeRemaining: 0,
    });

    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
  }, [onVolumeChange]);

  // Toggle Colic Soothe Mode
  const toggleColicSoothe = useCallback(() => {
    if (state.isActive) {
      stopColicSoothe();
    } else {
      startColicSoothe();
    }
  }, [state.isActive, startColicSoothe, stopColicSoothe]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Get phase label for display
  const getPhaseLabel = useCallback((): string => {
    switch (state.phase) {
      case 'getting-attention':
        return 'Getting Attention';
      case 'calming':
        return 'Calming';
      case 'soothing':
        return 'Soothing';
      case 'complete':
        return 'Complete';
      default:
        return 'Ready';
    }
  }, [state.phase]);

  // Format time remaining
  const formatTimeRemaining = useCallback((): string => {
    const minutes = Math.floor(state.timeRemaining / 60);
    const seconds = state.timeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, [state.timeRemaining]);

  return {
    state,
    startColicSoothe,
    stopColicSoothe,
    toggleColicSoothe,
    getPhaseLabel,
    formatTimeRemaining,
    totalDuration,
  };
};
