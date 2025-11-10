import { useState, useEffect, useCallback, useRef } from 'react';

export interface CalibrationSettings {
  isCalibrated: boolean;
  deviceCalibrationOffset: number; // dB offset to apply
  calibrationDate: string | null;
  deviceModel: string | null;
}

const DEFAULT_SETTINGS: CalibrationSettings = {
  isCalibrated: false,
  deviceCalibrationOffset: 0,
  calibrationDate: null,
  deviceModel: null
};

// Reference dB levels at different volume percentages (ideal device)
const REFERENCE_DB_LEVELS = {
  20: 35, // 20% = 35dB
  30: 40, // 30% = 40dB  
  40: 45, // 40% = 45dB
  50: 50, // 50% = 50dB (AAP limit)
  60: 55, // 60% = 55dB
  70: 60, // 70% = 60dB
  80: 65, // 80% = 65dB
  90: 70, // 90% = 70dB
  100: 75 // 100% = 75dB
};

export function useCalibrationMode() {
  const [settings, setSettings] = useState<CalibrationSettings>(() => {
    const saved = localStorage.getItem('alora-calibration-settings');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [isCalibrating, setIsCalibrating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [measuredLevels, setMeasuredLevels] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('alora-calibration-settings', JSON.stringify(settings));
  }, [settings]);

  // Get device model
  const getDeviceModel = useCallback(() => {
    const userAgent = navigator.userAgent;
    if (/iPhone/.test(userAgent)) {
      const match = userAgent.match(/iPhone OS (\d+_\d+)/);
      return match ? `iPhone ${match[1].replace('_', '.')}` : 'iPhone';
    }
    if (/iPad/.test(userAgent)) {
      return 'iPad';
    }
    if (/Android/.test(userAgent)) {
      const match = userAgent.match(/Android (\d+\.\d+)/);
      return match ? `Android ${match[1]}` : 'Android';
    }
    if (/Windows/.test(userAgent)) {
      return 'Windows';
    }
    if (/Mac/.test(userAgent)) {
      return 'macOS';
    }
    return 'Unknown Device';
  }, []);

  // Start calibration process
  const startCalibration = useCallback(() => {
    setIsCalibrating(true);
    setCurrentStep(0);
    setMeasuredLevels([]);
  }, []);

  // Cancel calibration
  const cancelCalibration = useCallback(() => {
    setIsCalibrating(false);
    setCurrentStep(0);
    setMeasuredLevels([]);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  // Play calibration tone at specific volume
  const playCalibrationTone = useCallback(async (volumePercent: number) => {
    try {
      // Create oscillator for calibration tone (440Hz sine wave)
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 440; // A4 note
      oscillator.type = 'sine';
      
      // Set volume based on percentage
      const volume = volumePercent / 100;
      gainNode.gain.value = volume * 0.3; // Reduce overall volume for safety
      
      oscillator.start();
      
      // Play for 3 seconds
      setTimeout(() => {
        oscillator.stop();
        audioContext.close();
      }, 3000);
      
      return true;
    } catch (error) {
      console.error('Error playing calibration tone:', error);
      return false;
    }
  }, []);

  // Record measured level
  const recordMeasuredLevel = useCallback((actualDb: number) => {
    setMeasuredLevels(prev => [...prev, actualDb]);
  }, []);

  // Calculate calibration offset
  const calculateCalibrationOffset = useCallback(() => {
    if (measuredLevels.length < 3) return 0;
    
    // Use the last 3 measurements for accuracy
    const recentMeasurements = measuredLevels.slice(-3);
    const averageMeasured = recentMeasurements.reduce((a, b) => a + b, 0) / recentMeasurements.length;
    
    // Expected level at 50% volume
    const expectedLevel = REFERENCE_DB_LEVELS[50];
    
    // Calculate offset
    const offset = expectedLevel - averageMeasured;
    
    return Math.round(offset * 10) / 10; // Round to 1 decimal place
  }, [measuredLevels]);

  // Complete calibration
  const completeCalibration = useCallback(() => {
    const offset = calculateCalibrationOffset();
    const deviceModel = getDeviceModel();
    
    setSettings({
      isCalibrated: true,
      deviceCalibrationOffset: offset,
      calibrationDate: new Date().toISOString(),
      deviceModel
    });
    
    setIsCalibrating(false);
    setCurrentStep(0);
    setMeasuredLevels([]);
  }, [calculateCalibrationOffset, getDeviceModel]);

  // Next step function - memoized to prevent infinite re-renders
  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, calibrationSteps.length - 1));
  }, []);

  // Previous step function - memoized to prevent infinite re-renders
  const previousStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  }, []);

  // Reset calibration
  const resetCalibration = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Apply calibration to volume percentage
  const getCalibratedVolume = useCallback((volumePercent: number): number => {
    if (!settings.isCalibrated) {
      return volumePercent;
    }
    
    // Get expected dB level for this volume
    const expectedDb = REFERENCE_DB_LEVELS[volumePercent as keyof typeof REFERENCE_DB_LEVELS] || 
                      (volumePercent * 0.75); // Fallback calculation
    
    // Apply calibration offset
    const calibratedDb = expectedDb + settings.deviceCalibrationOffset;
    
    // Convert back to volume percentage
    const calibratedVolume = Math.max(0, Math.min(100, (calibratedDb / 75) * 100));
    
    return Math.round(calibratedVolume);
  }, [settings]);

  // Get actual dB level for volume (with calibration)
  const getActualDbLevel = useCallback((volumePercent: number): number => {
    const expectedDb = REFERENCE_DB_LEVELS[volumePercent as keyof typeof REFERENCE_DB_LEVELS] || 
                      (volumePercent * 0.75);
    
    if (!settings.isCalibrated) {
      return expectedDb;
    }
    
    return expectedDb + settings.deviceCalibrationOffset;
  }, [settings]);

  // Calibration steps
  const calibrationSteps = [
    {
      title: "Welcome to Calibration",
      description: "We'll help you calibrate your device for accurate sound levels. You'll need a sound level meter app.",
      volume: 0,
      instruction: "Make sure you're in a quiet room and have a sound level meter ready."
    },
    {
      title: "Test Tone at 30% Volume",
      description: "We'll play a test tone at 30% volume. Measure the actual dB level.",
      volume: 30,
      instruction: "Position your phone 1 meter from the sound meter. Tap 'Play Tone' and measure."
    },
    {
      title: "Test Tone at 50% Volume", 
      description: "Now we'll test at 50% volume (the AAP safety limit).",
      volume: 50,
      instruction: "Tap 'Play Tone' and measure the actual dB level at 1 meter distance."
    },
    {
      title: "Test Tone at 70% Volume",
      description: "Final test at 70% volume to complete calibration.",
      volume: 70,
      instruction: "Tap 'Play Tone' and measure the actual dB level at 1 meter distance."
    },
    {
      title: "Calibration Complete",
      description: "Your device has been calibrated for accurate sound levels.",
      volume: 0,
      instruction: "Sound levels will now be adjusted based on your device's characteristics."
    }
  ];

  const currentCalibrationStep = calibrationSteps[currentStep];

  return {
    // Settings
    settings,
    isCalibrating,
    currentStep,
    measuredLevels,
    currentCalibrationStep,
    
    // Actions
    startCalibration,
    cancelCalibration,
    playCalibrationTone,
    recordMeasuredLevel,
    completeCalibration,
    resetCalibration,
    
    // Calibration helpers
    calculateCalibrationOffset,
    nextStep,
    previousStep,
    
    // Volume conversion
    getCalibratedVolume,
    getActualDbLevel,
    
    // Device info
    getDeviceModel
  };
}