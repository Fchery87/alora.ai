import { useState, useEffect } from 'react';

/**
 * Night Light Mode Hook
 * 
 * Manages Night Light Mode state with localStorage persistence.
 * Night Light Mode uses ultra-dim red color scheme to preserve
 * night vision and melatonin production during nighttime use.
 */
export const useNightLightMode = () => {
  const [isNightLightMode, setIsNightLightMode] = useState<boolean>(() => {
    // Initialize from localStorage
    const saved = localStorage.getItem('nightLightMode');
    return saved === 'true';
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('nightLightMode', String(isNightLightMode));
  }, [isNightLightMode]);

  const toggleNightLightMode = () => {
    setIsNightLightMode(prev => !prev);
  };

  return {
    isNightLightMode,
    toggleNightLightMode,
  };
};
