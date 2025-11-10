import { useState, useRef, useEffect, useCallback } from 'react';
import { Sound, PlaybackState, TimerOption, VOLUME_ZONES } from '../types/audio';
import { useErrorLogging } from './useErrorLogging';

export interface AudioError {
  type: 'network' | 'format' | 'file-not-found' | 'permission' | 'unknown';
  message: string;
  technical: string;
  soundName?: string;
  retryCount: number;
  maxRetries: number;
  occurredAt: number;
}

export interface FallbackAudioOption {
  name: string;
  url: string;
  type: string;
  available: boolean;
}

export const useEnhancedAudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { logError } = useErrorLogging();
  
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentSound: null,
    volume: 60,
    timer: 'continuous',
    colicMode: false,
    fadeInProgress: false,
    fadeOutProgress: false,
    isLoading: false,
    isLoadingAudio: false,
    audioLoadError: null,
    audioRetryCount: 0
  });
  
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [colicModeProgress, setColicModeProgress] = useState<number>(0);
  const [colicRampInterval, setColicRampInterval] = useState<NodeJS.Timeout | null>(null);
  const [colicShushInterval, setColicShushInterval] = useState<NodeJS.Timeout | null>(null);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingStage, setLoadingStage] = useState<'idle' | 'downloading' | 'processing' | 'ready' | 'error' | 'retrying'>('idle');
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>(navigator.onLine ? 'online' : 'offline');
  const [offlineMode, setOfflineMode] = useState<boolean>(!navigator.onLine);
  const [audioError, setAudioError] = useState<AudioError | null>(null);
  const [fallbackOptions, setFallbackOptions] = useState<FallbackAudioOption[]>([]);
  const [cachedAudios, setCachedAudios] = useState<Set<string>>(new Set());

  // Enhanced retry configuration with exponential backoff
  const RETRY_DELAYS = [1000, 2000, 4000, 8000, 16000]; // 1s, 2s, 4s, 8s, 16s
  const MAX_RETRIES = 5;
  const LOADING_TIMEOUT = 30000; // 30 seconds

  // Connection monitoring with enhanced detection
  useEffect(() => {
    const handleOnline = () => {
      setConnectionStatus('online');
      setOfflineMode(false);
      logConnectionChange('online');
    };
    
    const handleOffline = () => {
      setConnectionStatus('offline');
      setOfflineMode(true);
      logConnectionChange('offline');
      // Clear any pending audio operations
      clearRetryTimeout();
      handleAudioError({
        type: 'network',
        message: 'No internet connection. Limited to cached sounds only.',
        technical: 'Network connection lost',
        soundName: playbackState.currentSound?.name,
        retryCount: 0,
        maxRetries: 0,
        occurredAt: Date.now()
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [playbackState.currentSound?.name, logError]);

  const logConnectionChange = useCallback((status: 'online' | 'offline') => {
    logError(
      null,
      'connection_change',
      {
        message: `Connection status changed to ${status}`,
        timestamp: Date.now(),
        previousStatus: connectionStatus
      }
    );
  }, [connectionStatus, logError]);

  // Enhanced audio error handling
  const handleAudioError = useCallback((error: AudioError) => {
    setAudioError(error);
    setLoadingStage('error');
    setLoadingProgress(0);
    setPlaybackState(prev => ({
      ...prev,
      isPlaying: false,
      isLoadingAudio: false,
      audioLoadError: error.message,
      audioRetryCount: error.retryCount
    }));

    // Log error
    logError(new Error(error.technical), 'audio_loading', {
      errorType: error.type,
      soundName: error.soundName,
      retryCount: error.retryCount,
      connectionStatus
    });

    // Generate fallback options if applicable
    if (error.type === 'file-not-found' && playbackState.currentSound) {
      generateFallbackOptions(playbackState.currentSound);
    }
  }, [playbackState.currentSound, connectionStatus, logError]);

  const generateFallbackOptions = useCallback((sound: Sound) => {
    const options: FallbackAudioOption[] = [
      {
        name: 'White Noise (Fallback)',
        url: '/audio/new_white_noise_main.mp3',
        type: 'fallback',
        available: true
      },
      {
        name: 'Brown Noise (Fallback)',
        url: '/audio/brown_noise.mp3',
        type: 'fallback',
        available: true
      }
    ];
    setFallbackOptions(options);
  }, []);

  // Clear retry timeout
  const clearRetryTimeout = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  // Enhanced audio loading with exponential backoff
  const loadAudioWithRetry = useCallback(async (audioFile: string, soundName: string, retryCount = 0) => {
    if (offlineMode) {
      handleAudioError({
        type: 'network',
        message: 'Offline mode: Cannot load new sounds. Only cached sounds are available.',
        technical: 'Offline mode active',
        soundName,
        retryCount,
        maxRetries: 0,
        occurredAt: Date.now()
      });
      return;
    }

    if (retryCount >= MAX_RETRIES) {
      handleAudioError({
        type: 'unknown',
        message: 'Maximum retry attempts reached. Please check your connection and try again.',
        technical: `Failed to load ${audioFile} after ${MAX_RETRIES} retries`,
        soundName,
        retryCount,
        maxRetries: MAX_RETRIES,
        occurredAt: Date.now()
      });
      return;
    }

    setLoadingStage('downloading');
    setLoadingProgress(10);
    setPlaybackState(prev => ({
      ...prev,
      isLoadingAudio: true,
      audioLoadError: null,
      audioRetryCount: retryCount
    }));

    // Set loading timeout
    clearLoadingTimeout();
    loadingTimeoutRef.current = setTimeout(() => {
      handleAudioError({
        type: 'network',
        message: 'Audio loading timed out. Please check your connection.',
        technical: `Timeout loading ${audioFile}`,
        soundName,
        retryCount,
        maxRetries: MAX_RETRIES,
        occurredAt: Date.now()
      });
    }, LOADING_TIMEOUT);

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.loop = true;
        audioRef.current.preload = 'auto';
      }

      const audio = audioRef.current;
      
      // Reset audio element
      audio.src = '';
      audio.load();

      // Set up event listeners for enhanced progress tracking
      const handleLoadStart = () => {
        setLoadingStage('downloading');
        setLoadingProgress(20);
      };

      const handleProgress = (e: Event) => {
        if (e.target && 'buffered' in e.target) {
          const target = e.target as HTMLAudioElement;
          if (target.buffered.length > 0 && target.duration) {
            const progress = Math.min((target.buffered.end(0) / target.duration) * 100, 90);
            setLoadingProgress(20 + progress * 0.7); // 20% to 90%
          }
        }
      };

      const handleLoadedData = () => {
        setLoadingStage('processing');
        setLoadingProgress(95);
      };

      const handleCanPlay = () => {
        clearLoadingTimeout();
        setLoadingStage('ready');
        setLoadingProgress(100);
        setPlaybackState(prev => ({
          ...prev,
          isLoading: false,
          isLoadingAudio: false,
          audioLoadError: null,
          audioRetryCount: 0
        }));
        
        // Cache the successful audio
        setCachedAudios(prev => new Set(prev).add(audioFile));
        
        // Reset progress after delay
        setTimeout(() => {
          setLoadingProgress(0);
          setLoadingStage('idle');
          setAudioError(null);
        }, 1000);
      };

      const handleError = (e: Event) => {
        clearLoadingTimeout();
        const target = e.target as HTMLAudioElement;
        const error = target.error;
        
        let errorType: AudioError['type'] = 'unknown';
        let errorMessage = 'Unknown error occurred';
        
        if (error) {
          switch (error.code) {
            case MediaError.MEDIA_ERR_ABORTED:
              errorType = 'network';
              errorMessage = 'Audio loading was aborted. Please try again.';
              break;
            case MediaError.MEDIA_ERR_NETWORK:
              errorType = 'network';
              errorMessage = connectionStatus === 'offline'
                ? 'No internet connection. Please check your network.'
                : 'Network error occurred while loading audio. Please check your connection.';
              break;
            case MediaError.MEDIA_ERR_DECODE:
              errorType = 'format';
              errorMessage = 'The audio file format is not supported by your browser.';
              break;
            case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
              errorType = 'file-not-found';
              errorMessage = 'The audio file is not available or could not be found.';
              break;
            default:
              errorType = 'unknown';
              errorMessage = 'An unknown error occurred while loading the audio.';
          }
        }

        // Retry with exponential backoff
        if (retryCount < MAX_RETRIES) {
          const delay = RETRY_DELAYS[Math.min(retryCount, RETRY_DELAYS.length - 1)];
          
          setLoadingStage('retrying');
          setPlaybackState(prev => ({
            ...prev,
            isLoadingAudio: false,
            audioLoadError: `Retrying in ${delay / 1000} seconds...`
          }));

          retryTimeoutRef.current = setTimeout(() => {
            loadAudioWithRetry(audioFile, soundName, retryCount + 1);
          }, delay);
        } else {
          handleAudioError({
            type: errorType,
            message: errorMessage,
            technical: `Audio error: ${error?.message || 'Unknown'} (Code: ${error?.code || 'N/A'})`,
            soundName,
            retryCount,
            maxRetries: MAX_RETRIES,
            occurredAt: Date.now()
          });
        }
      };

      const handleStalled = () => {
        // Handle slow loading without immediate failure
        setPlaybackState(prev => ({
          ...prev,
          audioLoadError: 'Audio loading is taking longer than expected...'
        }));
      };

      // Add event listeners
      audio.addEventListener('loadstart', handleLoadStart);
      audio.addEventListener('progress', handleProgress);
      audio.addEventListener('loadeddata', handleLoadedData);
      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('error', handleError);
      audio.addEventListener('stalled', handleStalled);

      // Load the audio
      audio.src = audioFile;
      audio.load();

      // Clean up function
      return () => {
        audio.removeEventListener('loadstart', handleLoadStart);
        audio.removeEventListener('progress', handleProgress);
        audio.removeEventListener('loadeddata', handleLoadedData);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('stalled', handleStalled);
      };

    } catch (error) {
      clearLoadingTimeout();
      handleAudioError({
        type: 'unknown',
        message: 'An unexpected error occurred while preparing the audio.',
        technical: `Exception: ${error}`,
        soundName,
        retryCount,
        maxRetries: MAX_RETRIES,
        occurredAt: Date.now()
      });
    }
  }, [offlineMode, connectionStatus, handleAudioError, logError]);

  const clearLoadingTimeout = useCallback(() => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }
  }, []);

  // Retry loading current audio
  const retryLoadAudio = useCallback(() => {
    if (playbackState.currentSound && audioError) {
      clearRetryTimeout();
      loadAudioWithRetry(
        playbackState.currentSound.audioFile,
        playbackState.currentSound.name,
        audioError.retryCount
      );
    }
  }, [playbackState.currentSound, audioError, loadAudioWithRetry, clearRetryTimeout]);

  // Initialize audio element with enhanced error handling
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.preload = 'auto';
    }

    return () => {
      clearRetryTimeout();
      clearLoadingTimeout();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Enhanced timer handling with gradual 10-minute fade-out
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let fadeInterval: NodeJS.Timeout | null = null;
    
    if (playbackState.isPlaying && playbackState.timer !== 'continuous' && timeRemaining !== null) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            handleStop();
            return null;
          }
          
          // Start gradual fade when 10 minutes (600 seconds) remaining
          if (prev <= 600 && prev > 1 && audioRef.current) {
            if (!isFadingOut) {
              setIsFadingOut(true);
              const startVolume = playbackState.volume;
              
              // Clear any existing fade interval
              if (fadeInterval) clearInterval(fadeInterval);
              
              // Gradually reduce volume over remaining time
              fadeInterval = setInterval(() => {
                setTimeRemaining(current => {
                  if (current === null || current <= 1) {
                    if (fadeInterval) clearInterval(fadeInterval);
                    return current;
                  }
                  
                  // Calculate target volume based on remaining time
                  const targetVolume = (current / 600) * startVolume;
                  
                  if (audioRef.current) {
                    audioRef.current.volume = Math.max(targetVolume / 100, 0);
                    setPlaybackState(prev => ({ ...prev, volume: Math.round(targetVolume) }));
                  }
                  
                  return current;
                });
              }, 1000);
            }
          }
          
          return prev - 1;
        });
      }, 1000);
    } else {
      setIsFadingOut(false);
    }
    
    return () => {
      if (interval) clearInterval(interval);
      if (fadeInterval) clearInterval(fadeInterval);
    };
  }, [playbackState.isPlaying, playbackState.timer, timeRemaining, isFadingOut, playbackState.volume]);

  // Initialize cached audios from localStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem('alora-cached-audios');
      if (cached) {
        setCachedAudios(new Set(JSON.parse(cached)));
      }
    } catch (error) {
      logError(error, 'storage_read');
    }
  }, [logError]);

  // Save cached audios to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('alora-cached-audios', JSON.stringify(Array.from(cachedAudios)));
    } catch (error) {
      logError(error, 'storage_write');
    }
  }, [cachedAudios, logError]);

  // Enhanced play/pause handling
  const handlePlay = useCallback(() => {
    if (!audioRef.current || !playbackState.currentSound) return;
    
    const audio = audioRef.current;
    
    if (playbackState.isPlaying) {
      // Pause
      audio.pause();
      setPlaybackState(prev => ({ ...prev, isPlaying: false }));
    } else {
      // Play with fade in
      audio.play().then(() => {
        fadeAudio('in', 2000);
        setPlaybackState(prev => ({ ...prev, isPlaying: true }));
        
        // Start timer if set
        if (playbackState.timer !== 'continuous') {
          setTimeRemaining(playbackState.timer * 60);
        }
      }).catch(error => {
        logError(error, 'audio_playback');
        handleAudioError({
          type: 'network',
          message: 'Failed to play audio. Please check your audio device and try again.',
          technical: `Play failed: ${error.message}`,
          soundName: playbackState.currentSound?.name,
          retryCount: 0,
          maxRetries: 0,
          occurredAt: Date.now()
        });
      });
    }
  }, [playbackState, logError, handleAudioError]);

  // Enhanced stop handling
  const handleStop = useCallback(() => {
    if (!audioRef.current) return;
    
    fadeAudio('out', 2000);
    
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setPlaybackState(prev => ({ ...prev, isPlaying: false }));
      setTimeRemaining(null);
    }, 2000);
  }, []);

  // Enhanced sound selection with offline detection
  const handleSoundSelect = useCallback((sound: Sound) => {
    // Check if sound is available in offline mode
    if (offlineMode && !cachedAudios.has(sound.audioFile)) {
      handleAudioError({
        type: 'network',
        message: 'This sound is not available offline. Please connect to the internet.',
        technical: 'Offline mode: sound not cached',
        soundName: sound.name,
        retryCount: 0,
        maxRetries: 0,
        occurredAt: Date.now()
      });
      return;
    }
    
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    // Always stop current audio first to prevent conflicts
    if (playbackState.isPlaying) {
      audio.pause();
      audio.currentTime = 0;
    }
    
    // Clear colic mode if active
    if (playbackState.colicMode) {
      if (colicRampInterval) {
        clearInterval(colicRampInterval);
        setColicRampInterval(null);
      }
      if (colicShushInterval) {
        clearInterval(colicShushInterval);
        setColicShushInterval(null);
      }
    }
    
    // Set loading state
    setPlaybackState(prev => ({
      ...prev,
      currentSound: sound,
      isPlaying: false, // Ensure we start with stopped state
      isLoading: true,
      isLoadingAudio: true,
      audioLoadError: null,
      audioRetryCount: 0,
      colicMode: false
    }));
    
    // Load the new sound
    loadAudioWithRetry(sound.audioFile, sound.name);
  }, [playbackState.isPlaying, playbackState.colicMode, offlineMode, cachedAudios, loadAudioWithRetry, colicRampInterval, colicShushInterval]);

  // Fallback audio selection
  const handleFallbackSelect = useCallback((fallbackOption: FallbackAudioOption) => {
    if (playbackState.currentSound && !offlineMode) {
      const fallbackSound: Sound = {
        id: `fallback-${Date.now()}`,
        name: fallbackOption.name,
        audioFile: fallbackOption.url,
        category: 'fallback',
        icon: '/icons/noise-icon.png'
      };
      
      handleSoundSelect(fallbackSound);
    }
  }, [playbackState.currentSound, offlineMode, handleSoundSelect]);

  // Volume change handling
  const handleVolumeChange = useCallback((newVolume: number) => {
    if (!audioRef.current) return;
    
    const clampedVolume = Math.max(0, Math.min(100, newVolume));
    audioRef.current.volume = clampedVolume / 100;
    
    setPlaybackState(prev => ({ ...prev, volume: clampedVolume }));
  }, []);

  // Timer change handling
  const handleTimerChange = useCallback((timer: TimerOption) => {
    setPlaybackState(prev => ({ ...prev, timer }));
    
    if (timer !== 'continuous') {
      setTimeRemaining(timer * 60);
    } else {
      setTimeRemaining(null);
    }
  }, []);

  // Emergency stop with enhanced handling
  const handleEmergencyStop = useCallback(() => {
    if (!audioRef.current) return;
    
    // Clear intervals and timeouts
    clearRetryTimeout();
    clearLoadingTimeout();
    
    if (colicRampInterval) {
      clearInterval(colicRampInterval);
      setColicRampInterval(null);
    }
    if (colicShushInterval) {
      clearInterval(colicShushInterval);
      setColicShushInterval(null);
    }
    
    // Immediate stop
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setPlaybackState(prev => ({ 
      ...prev, 
      isPlaying: false, 
      colicMode: false,
      fadeInProgress: false,
      fadeOutProgress: false
    }));
    setTimeRemaining(null);
    setColicModeProgress(0);
    
    // Clear any audio errors
    setAudioError(null);
    setLoadingStage('idle');
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
  }, [colicRampInterval, colicShushInterval, clearRetryTimeout, clearLoadingTimeout]);

  // Enhanced fade handling
  const fadeAudio = useCallback((direction: 'in' | 'out', duration: number = 2000) => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    const steps = 20;
    const stepTime = duration / steps;
    const stepVolume = direction === 'in' ? (playbackState.volume / 100) / steps : (audio.volume * 100) / steps;
    
    if (direction === 'in') {
      setPlaybackState(prev => ({ ...prev, fadeInProgress: true }));
      audio.volume = 0;
    } else {
      setPlaybackState(prev => ({ ...prev, fadeOutProgress: true }));
    }
    
    let currentStep = 0;
    const fadeInterval = setInterval(() => {
      currentStep++;
      
      if (direction === 'in') {
        audio.volume = Math.min((currentStep * stepVolume), playbackState.volume / 100);
      } else {
        audio.volume = Math.max((audio.volume * 100 - stepVolume) / 100, 0);
      }
      
      if (currentStep >= steps) {
        clearInterval(fadeInterval);
        setPlaybackState(prev => ({ ...prev, fadeInProgress: false, fadeOutProgress: false }));
      }
    }, stepTime);
  }, [playbackState.volume]);

  // Colic mode handlers (enhanced from original)
  const handleColicMode = useCallback(() => {
    if (!audioRef.current || !playbackState.currentSound || playbackState.colicMode) {
      return;
    }
    
    const audio = audioRef.current;
    const currentVolume = playbackState.volume;
    const targetVolume = 70;
    const rampDuration = 30;
    
    setPlaybackState(prev => ({ ...prev, colicMode: true }));
    
    // Clear existing intervals
    if (colicRampInterval) {
      clearInterval(colicRampInterval);
    }
    if (colicShushInterval) {
      clearInterval(colicShushInterval);
    }
    
    audio.volume = currentVolume / 100;
    
    let currentTime = 0;
    const rampInterval = setInterval(() => {
      currentTime += 1;
      const progress = Math.min(currentTime / rampDuration, 1);
      const newVolume = currentVolume + (targetVolume - currentVolume) * progress;
      
      audio.volume = newVolume / 100;
      setPlaybackState(prev => ({ 
        ...prev, 
        volume: Math.round(newVolume),
        colicMode: true 
      }));
      setColicModeProgress(progress * 100);
      
      if (currentTime >= rampDuration) {
        clearInterval(rampInterval);
        
        setColicShushInterval(setInterval(() => {
          // Maintain volume
        }, 15000));
        
        // Auto-exit after 5 minutes
        setTimeout(() => {
          if (playbackState.colicMode) {
            handleStopColicMode();
          }
        }, 300000);
      }
    }, 1000);
    
    setColicRampInterval(rampInterval);
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  }, [playbackState.currentSound, playbackState.volume, playbackState.colicMode, colicRampInterval, colicShushInterval]);

  const handleStopColicMode = useCallback(() => {
    if (colicRampInterval) {
      clearInterval(colicRampInterval);
    }
    if (colicShushInterval) {
      clearInterval(colicShushInterval);
    }
    
    if (audioRef.current) {
      const safeVolume = 50;
      const currentVolume = playbackState.volume;
      const steps = 10;
      const stepVolume = (currentVolume - safeVolume) / steps;
      let currentStep = 0;
      
      const fadeInterval = setInterval(() => {
        currentStep++;
        const newVolume = Math.max(currentVolume - (stepVolume * currentStep), safeVolume);
        
        audioRef.current!.volume = newVolume / 100;
        setPlaybackState(prev => ({ ...prev, volume: Math.round(newVolume) }));
        
        if (currentStep >= steps) {
          clearInterval(fadeInterval);
          setPlaybackState(prev => ({ ...prev, colicMode: false, volume: safeVolume }));
          setColicModeProgress(0);
        }
      }, 500);
    }
  }, [playbackState.volume, colicRampInterval, colicShushInterval]);

  const getVolumeColor = useCallback((volume: number): string => {
    const zone = VOLUME_ZONES.find(z => volume >= z.min && volume < z.max);
    return zone?.color || '#A0A0A0';
  }, []);

  return {
    // State
    playbackState,
    timeRemaining,
    colicModeProgress,
    loadingProgress,
    loadingStage,
    connectionStatus,
    offlineMode,
    audioError,
    fallbackOptions,
    cachedAudios,
    isFadingOut,
    
    // Actions
    getVolumeColor,
    handlePlay,
    handleStop,
    handleEmergencyStop,
    handleStopColicMode,
    handleSoundSelect,
    handleVolumeChange,
    handleTimerChange,
    handleColicMode,
    retryLoadAudio,
    handleFallbackSelect,
    
    // Error handling
    clearRetryTimeout
  };
};