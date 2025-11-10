import { useState, useEffect, useCallback } from 'react';

interface ScheduledDimmingConfig {
  enabled: boolean;
  startHour: number; // 0-23
  endHour: number; // 0-23
}

interface UseScheduledDimmingReturn {
  shouldAutoEnable: boolean;
  config: ScheduledDimmingConfig;
  updateConfig: (config: Partial<ScheduledDimmingConfig>) => void;
  isWithinSchedule: boolean;
}

const STORAGE_KEY = 'alora_scheduled_dimming';

const DEFAULT_CONFIG: ScheduledDimmingConfig = {
  enabled: false,
  startHour: 22, // 10 PM
  endHour: 6, // 6 AM
};

/**
 * Hook for scheduled auto-dimming (Night Light Mode)
 * Automatically enables Night Light Mode during specified time range
 * Uses device local time for scheduling
 */
export function useScheduledDimming(): UseScheduledDimmingReturn {
  const [config, setConfig] = useState<ScheduledDimmingConfig>(() => {
    // Load from localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          enabled: parsed.enabled ?? DEFAULT_CONFIG.enabled,
          startHour: parsed.startHour ?? DEFAULT_CONFIG.startHour,
          endHour: parsed.endHour ?? DEFAULT_CONFIG.endHour,
        };
      }
    } catch (error) {
      console.error('Failed to load scheduled dimming config:', error);
    }
    return DEFAULT_CONFIG;
  });

  const [isWithinSchedule, setIsWithinSchedule] = useState(false);

  /**
   * Check if current time is within the scheduled range
   */
  const checkSchedule = useCallback(() => {
    const now = new Date();
    const currentHour = now.getHours();

    let withinSchedule = false;

    if (config.startHour < config.endHour) {
      // Same day range (e.g., 10 AM - 6 PM)
      withinSchedule = currentHour >= config.startHour && currentHour < config.endHour;
    } else {
      // Overnight range (e.g., 10 PM - 6 AM)
      withinSchedule = currentHour >= config.startHour || currentHour < config.endHour;
    }

    setIsWithinSchedule(withinSchedule);
  }, [config.startHour, config.endHour]);

  /**
   * Update configuration and persist to localStorage
   */
  const updateConfig = useCallback((updates: Partial<ScheduledDimmingConfig>) => {
    setConfig((prev) => {
      const newConfig = { ...prev, ...updates };
      
      // Persist to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      } catch (error) {
        console.error('Failed to save scheduled dimming config:', error);
      }
      
      return newConfig;
    });
  }, []);

  // Check schedule on mount and when config changes
  useEffect(() => {
    checkSchedule();
  }, [checkSchedule]);

  // Set up interval to check every minute
  useEffect(() => {
    const interval = setInterval(() => {
      checkSchedule();
    }, 60000); // Check every 60 seconds

    return () => clearInterval(interval);
  }, [checkSchedule]);

  const shouldAutoEnable = config.enabled && isWithinSchedule;

  return {
    shouldAutoEnable,
    config,
    updateConfig,
    isWithinSchedule,
  };
}
