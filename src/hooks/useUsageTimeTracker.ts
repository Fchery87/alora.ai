import { useState, useEffect, useRef, useCallback } from 'react';
import { BabyAge } from './useAgeRecommendations';

interface UsageTimeState {
  todayUsage: number; // minutes used today
  sessionUsage: number; // minutes in current session
  lastResetDate: string; // YYYY-MM-DD format
  isApproachingLimit: boolean;
  hasExceededLimit: boolean;
}

interface UsageLimits {
  dailyLimit: number; // minutes per day
  sessionLimit: number; // minutes per session
}

const USAGE_LIMITS: Record<BabyAge, UsageLimits> = {
  '0-3': { 
    dailyLimit: 4 * 60, // 4 hours daily
    sessionLimit: 2 * 60, // 2 hours per session
  },
  '3-6': { 
    dailyLimit: 6 * 60, // 6 hours daily
    sessionLimit: 3 * 60, // 3 hours per session
  },
  '6-12': { 
    dailyLimit: 8 * 60, // 8 hours daily
    sessionLimit: 4 * 60, // 4 hours per session
  },
  '12+': { 
    dailyLimit: 10 * 60, // 10 hours daily
    sessionLimit: 4 * 60, // 4 hours per session
  },
  'not-specified': { 
    dailyLimit: 6 * 60, // Default 6 hours
    sessionLimit: 3 * 60, // Default 3 hours
  }
};

interface UseUsageTimeTrackerProps {
  isPlaying: boolean;
  babyAge: BabyAge;
  onDailyLimitReached?: () => void;
  onSessionLimitReached?: () => void;
  onWarningThreshold?: (minutesUsed: number, limit: number) => void;
}

export const useUsageTimeTracker = ({
  isPlaying,
  babyAge,
  onDailyLimitReached,
  onSessionLimitReached,
  onWarningThreshold,
}: UseUsageTimeTrackerProps) => {
  const [state, setState] = useState<UsageTimeState>(() => {
    const saved = localStorage.getItem('alora-usage-time');
    const today = new Date().toISOString().split('T')[0];
    
    if (saved) {
      const parsed = JSON.parse(saved);
      // Reset if it's a new day
      if (parsed.lastResetDate !== today) {
        return {
          todayUsage: 0,
          sessionUsage: 0,
          lastResetDate: today,
          isApproachingLimit: false,
          hasExceededLimit: false,
        };
      }
      return parsed;
    }
    
    return {
      todayUsage: 0,
      sessionUsage: 0,
      lastResetDate: today,
      isApproachingLimit: false,
      hasExceededLimit: false,
    };
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);
  const limits = USAGE_LIMITS[babyAge];

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('alora-usage-time', JSON.stringify(state));
  }, [state]);

  // Check if usage is approaching limits
  const checkUsageLimits = useCallback((dailyUsage: number, sessionUsage: number) => {
    const dailyWarningThreshold = limits.dailyLimit * 0.8; // 80% of daily limit
    const sessionWarningThreshold = limits.sessionLimit * 0.8; // 80% of session limit

    const isApproachingDaily = dailyUsage >= dailyWarningThreshold;
    const isApproachingSession = sessionUsage >= sessionWarningThreshold;
    const hasExceededDaily = dailyUsage >= limits.dailyLimit;
    const hasExceededSession = sessionUsage >= limits.sessionLimit;

    // Update state
    setState(prev => ({
      ...prev,
      isApproachingLimit: isApproachingDaily || isApproachingSession,
      hasExceededLimit: hasExceededDaily || hasExceededSession,
    }));

    // Trigger callbacks
    if (hasExceededDaily && onDailyLimitReached) {
      onDailyLimitReached();
    }
    
    if (hasExceededSession && onSessionLimitReached) {
      onSessionLimitReached();
    }
    
    if ((isApproachingDaily || isApproachingSession) && onWarningThreshold) {
      const higherUsage = Math.max(dailyUsage, sessionUsage);
      const higherLimit = Math.max(limits.dailyLimit, limits.sessionLimit);
      onWarningThreshold(higherUsage, higherLimit);
    }
  }, [limits, onDailyLimitReached, onSessionLimitReached, onWarningThreshold]);

  // Main tracking effect
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (isPlaying) {
      // Start session timer
      if (!sessionStartTimeRef.current) {
        sessionStartTimeRef.current = Date.now();
      }

      intervalRef.current = setInterval(() => {
        setState(prev => {
          const newSessionUsage = prev.sessionUsage + 1;
          const newDailyUsage = prev.todayUsage + 1;
          
          checkUsageLimits(newDailyUsage, newSessionUsage);
          
          return {
            ...prev,
            sessionUsage: newSessionUsage,
            todayUsage: newDailyUsage,
          };
        });
      }, 60000); // Update every minute
    } else {
      // Stop session timer
      if (sessionStartTimeRef.current) {
        sessionStartTimeRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, checkUsageLimits]);

  // Reset daily usage at midnight
  useEffect(() => {
    const checkMidnight = () => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      
      if (state.lastResetDate !== today) {
        setState(prev => ({
          ...prev,
          todayUsage: 0,
          sessionUsage: 0,
          lastResetDate: today,
          isApproachingLimit: false,
          hasExceededLimit: false,
        }));
      }
    };

    // Check every minute
    const midnightCheck = setInterval(checkMidnight, 60000);
    
    return () => clearInterval(midnightCheck);
  }, [state.lastResetDate]);

  const resetSessionUsage = useCallback(() => {
    setState(prev => ({
      ...prev,
      sessionUsage: 0,
    }));
    sessionStartTimeRef.current = Date.now();
  }, []);

  const formatTime = useCallback((minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }, []);

  const getUsageStats = useCallback(() => {
    return {
      dailyUsage: state.todayUsage,
      sessionUsage: state.sessionUsage,
      dailyLimit: limits.dailyLimit,
      sessionLimit: limits.sessionLimit,
      dailyRemaining: Math.max(0, limits.dailyLimit - state.todayUsage),
      sessionRemaining: Math.max(0, limits.sessionLimit - state.sessionUsage),
      isApproachingLimit: state.isApproachingLimit,
      hasExceededLimit: state.hasExceededLimit,
    };
  }, [state, limits]);

  return {
    // State
    todayUsage: state.todayUsage,
    sessionUsage: state.sessionUsage,
    isApproachingLimit: state.isApproachingLimit,
    hasExceededLimit: state.hasExceededLimit,
    
    // Computed
    limits,
    usageStats: getUsageStats(),
    
    // Actions
    resetSessionUsage,
    formatTime,
  };
};