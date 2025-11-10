import { useState, useEffect, useCallback } from 'react';

export interface ParentalControlSettings {
  maxVolumeLock: boolean;
  maxVolumeLimit: number;
  requireAuthForChanges: boolean;
  pinCode: string | null;
}

const DEFAULT_SETTINGS: ParentalControlSettings = {
  maxVolumeLock: false,
  maxVolumeLimit: 50, // AAP compliant default
  requireAuthForChanges: false,
  pinCode: null
};

export function useParentalControls() {
  const [settings, setSettings] = useState<ParentalControlSettings>(() => {
    const saved = localStorage.getItem('alora-parental-controls');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authTimeout, setAuthTimeout] = useState<NodeJS.Timeout | null>(null);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('alora-parental-controls', JSON.stringify(settings));
  }, [settings]);

  // Auto-logout after 5 minutes
  const startAuthTimeout = useCallback(() => {
    if (authTimeout) {
      clearTimeout(authTimeout);
    }
    
    const timeout = setTimeout(() => {
      setIsAuthenticated(false);
    }, 5 * 60 * 1000); // 5 minutes
    
    setAuthTimeout(timeout);
  }, [authTimeout]);

  // Authenticate with PIN
  const authenticate = useCallback((pin: string): boolean => {
    if (settings.pinCode && pin === settings.pinCode) {
      setIsAuthenticated(true);
      startAuthTimeout();
      return true;
    }
    return false;
  }, [settings.pinCode, startAuthTimeout]);

  // Logout
  const logout = useCallback(() => {
    setIsAuthenticated(false);
    if (authTimeout) {
      clearTimeout(authTimeout);
      setAuthTimeout(null);
    }
  }, [authTimeout]);

  // Update settings (requires auth if enabled)
  const updateSettings = useCallback((newSettings: Partial<ParentalControlSettings>, pin?: string): boolean => {
    if (settings.requireAuthForChanges && !isAuthenticated) {
      if (!pin || !authenticate(pin)) {
        return false;
      }
    }

    setSettings(prev => ({ ...prev, ...newSettings }));
    startAuthTimeout();
    return true;
  }, [settings.requireAuthForChanges, isAuthenticated, authenticate, startAuthTimeout]);

  // Set PIN code
  const setPinCode = useCallback((currentPin: string | null, newPin: string): boolean => {
    // If setting PIN for first time, no current PIN needed
    if (!settings.pinCode) {
      setSettings(prev => ({ ...prev, pinCode: newPin, requireAuthForChanges: true }));
      return true;
    }
    
    // If changing existing PIN, must authenticate first
    if (currentPin === settings.pinCode) {
      setSettings(prev => ({ ...prev, pinCode: newPin, requireAuthForChanges: true }));
      startAuthTimeout();
      return true;
    }
    
    return false;
  }, [settings.pinCode, startAuthTimeout]);

  // Remove PIN code
  const removePinCode = useCallback((pin: string): boolean => {
    if (pin === settings.pinCode) {
      setSettings(prev => ({ 
        ...prev, 
        pinCode: null, 
        requireAuthForChanges: false,
        maxVolumeLock: false 
      }));
      setIsAuthenticated(false);
      return true;
    }
    return false;
  }, [settings.pinCode]);

  // Check if volume is allowed
  const isVolumeAllowed = useCallback((volume: number): boolean => {
    if (!settings.maxVolumeLock) {
      return true;
    }
    return volume <= settings.maxVolumeLimit;
  }, [settings.maxVolumeLock, settings.maxVolumeLimit]);

  // Get the maximum allowed volume
  const getMaxAllowedVolume = useCallback((): number => {
    if (!settings.maxVolumeLock) {
      return 100; // No limit
    }
    return settings.maxVolumeLimit;
  }, [settings.maxVolumeLock, settings.maxVolumeLimit]);

  // Clamp volume to allowed range
  const clampVolume = useCallback((volume: number): number => {
    const maxAllowed = getMaxAllowedVolume();
    return Math.min(volume, maxAllowed);
  }, [getMaxAllowedVolume]);

  return {
    // Settings
    settings,
    isAuthenticated,
    
    // Actions
    authenticate,
    logout,
    updateSettings,
    setPinCode,
    removePinCode,
    
    // Volume controls
    isVolumeAllowed,
    getMaxAllowedVolume,
    clampVolume,
    
    // Helpers
    startAuthTimeout
  };
}