import { useState, useRef, useEffect, useCallback } from 'react';
import { Sound, PlaybackState, TimerOption, VOLUME_ZONES } from '../types/audio';

export const useAudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentSound: null,
    volume: 60, // Default to safe zone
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
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fadeStartVolumeRef = useRef<number>(0);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingStage, setLoadingStage] = useState<'idle' | 'downloading' | 'processing' | 'ready' | 'error' | 'retrying'>('idle');
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>(navigator.onLine ? 'online' : 'offline');
  
  // Connection monitoring
  useEffect(() => {
    const handleOnline = () => setConnectionStatus('online');
    const handleOffline = () => setConnectionStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Timer handling with gradual 10-minute fade-out
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (playbackState.isPlaying && playbackState.timer !== 'continuous' && timeRemaining !== null) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            // Timer finished, stop playback
            if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
              setPlaybackState(prevState => ({ ...prevState, isPlaying: false }));
            }
            setIsFadingOut(false);
            if (fadeIntervalRef.current) {
              clearInterval(fadeIntervalRef.current);
              fadeIntervalRef.current = null;
            }
            return null;
          }
          
          // Start gradual 10-minute fade when timer reaches 600 seconds (10 minutes)
          if (prev === 600 && !isFadingOut) {
            setIsFadingOut(true);
            fadeStartVolumeRef.current = playbackState.volume;
            
            // Calculate volume step per second for smooth linear fade
            const volumeStep = fadeStartVolumeRef.current / 600;
            
            // Clear any existing fade interval
            if (fadeIntervalRef.current) {
              clearInterval(fadeIntervalRef.current);
            }
            
            // Start gradual fade: reduce volume each second
            fadeIntervalRef.current = setInterval(() => {
              setTimeRemaining(current => {
                if (current === null || current <= 1) {
                  return current;
                }
                
                // Calculate target volume based on remaining time
                const targetVolume = (current / 600) * fadeStartVolumeRef.current;
                
                if (audioRef.current) {
                  audioRef.current.volume = Math.max(targetVolume / 100, 0);
                }
                
                setPlaybackState(prevState => ({
                  ...prevState,
                  volume: Math.max(Math.round(targetVolume), 0)
                }));
                
                return current;
              });
            }, 1000);
          }
          
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
    };
  }, [playbackState.isPlaying, playbackState.timer, timeRemaining, isFadingOut, playbackState.volume]);
  
  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.preload = 'auto';
      
      // Handle audio loading events with progress tracking
      audioRef.current.addEventListener('loadstart', () => {
        setLoadingStage('downloading');
        setLoadingProgress(10);
        setPlaybackState(prev => ({ ...prev, isLoadingAudio: true, audioLoadError: null }));
      });
      
      audioRef.current.addEventListener('progress', (e) => {
        if (e.target && 'buffered' in e.target) {
          const audio = e.target as HTMLAudioElement;
          if (audio.buffered.length > 0) {
            const progress = (audio.buffered.end(0) / audio.duration) * 100;
            setLoadingProgress(Math.min(progress, 90));
          }
        }
      });
      
      audioRef.current.addEventListener('loadeddata', () => {
        setLoadingStage('processing');
        setLoadingProgress(95);
        setPlaybackState(prev => ({ ...prev, isLoadingAudio: false }));
      });
      
      audioRef.current.addEventListener('canplay', () => {
        setLoadingStage('ready');
        setLoadingProgress(100);
        setPlaybackState(prev => ({ ...prev, isLoadingAudio: false }));
        
        // Reset progress after a delay
        setTimeout(() => {
          setLoadingProgress(0);
          setLoadingStage('idle');
        }, 1000);
      });
      
      audioRef.current.addEventListener('error', (e) => {
        console.error('Audio playback error:', e);
        setLoadingStage('error');
        setLoadingProgress(0);
        setPlaybackState(prev => ({ 
          ...prev, 
          isPlaying: false, 
          isLoadingAudio: false,
          audioLoadError: connectionStatus === 'offline' 
            ? 'No internet connection. Please check your network and try again.'
            : 'Failed to load audio file. Please check your internet connection and try again.'
        }));
      });
      
      // Handle network errors
      audioRef.current.addEventListener('abort', () => {
        setLoadingStage('error');
        setLoadingProgress(0);
        setPlaybackState(prev => ({ 
          ...prev, 
          isLoadingAudio: false,
          audioLoadError: connectionStatus === 'offline'
            ? 'Connection lost. Please check your network.'
            : 'Audio loading was interrupted. Please try again.'
        }));
      });
      
      // Handle timeout and stalled
      audioRef.current.addEventListener('stalled', () => {
        setPlaybackState(prev => ({ 
          ...prev, 
          audioLoadError: connectionStatus === 'offline'
            ? 'Connection lost. Please check your network and try again.'
            : 'Audio loading is taking too long. Please check your connection and try again.'
        }));
      });

      audioRef.current.addEventListener('suspend', () => {
        setLoadingProgress(prev => Math.max(prev, 50));
      });
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);
  
  const getVolumeColor = useCallback((volume: number): string => {
    const zone = VOLUME_ZONES.find(z => volume >= z.min && volume < z.max);
    return zone?.color || '#A0A0A0';
  }, []);
  
  // Fade in utility - smooth 60fps fade-in using requestAnimationFrame
  const fadeIn = useCallback((audioElement: HTMLAudioElement, duration: number = 2000, targetVolume: number): Promise<void> => {
    return new Promise((resolve) => {
      setPlaybackState(prev => ({ ...prev, fadeInProgress: true }));
      
      const startVolume = 0;
      const startTime = performance.now();
      audioElement.volume = startVolume;
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Smooth volume curve
        const currentVolume = startVolume + (targetVolume - startVolume) * progress;
        audioElement.volume = currentVolume;
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setPlaybackState(prev => ({ ...prev, fadeInProgress: false }));
          resolve();
        }
      };
      
      requestAnimationFrame(animate);
    });
  }, []);
  
  // Fade out utility - smooth 60fps fade-out using requestAnimationFrame
  const fadeOut = useCallback((audioElement: HTMLAudioElement, duration: number = 2000): Promise<void> => {
    return new Promise((resolve) => {
      setPlaybackState(prev => ({ ...prev, fadeOutProgress: true }));
      
      const startVolume = audioElement.volume;
      const startTime = performance.now();
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Smooth volume curve
        const currentVolume = startVolume * (1 - progress);
        audioElement.volume = Math.max(currentVolume, 0);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setPlaybackState(prev => ({ ...prev, fadeOutProgress: false }));
          resolve();
        }
      };
      
      requestAnimationFrame(animate);
    });
  }, []);
  
  const handlePlay = useCallback(() => {
    if (!audioRef.current || !playbackState.currentSound) return;
    
    const audio = audioRef.current;
    const targetVolume = playbackState.volume / 100;
    
    if (playbackState.isPlaying) {
      // Pause with 2-second fade-out
      fadeOut(audio, 2000).then(() => {
        audio.pause();
        setPlaybackState(prev => ({ ...prev, isPlaying: false }));
      });
    } else {
      // Play with 2-second fade in
      audio.play().then(() => {
        fadeIn(audio, 2000, targetVolume);
        setPlaybackState(prev => ({ ...prev, isPlaying: true }));
        
        // Start timer if set
        if (playbackState.timer !== 'continuous') {
          setTimeRemaining(playbackState.timer * 60);
        }
      }).catch(error => {
        console.error('Audio play failed:', error);
      });
    }
  }, [playbackState, fadeIn, fadeOut]);
  
  const handleStop = useCallback((fadeOutDuration: number = 2000) => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    fadeOut(audio, fadeOutDuration).then(() => {
      audio.pause();
      audio.currentTime = 0;
      setPlaybackState(prev => ({ ...prev, isPlaying: false }));
      setTimeRemaining(null);
    });
  }, [fadeOut]);
  
  const handleEmergencyStop = useCallback(() => {
    if (!audioRef.current) return;
    
    // Clear colic mode intervals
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
      // Don't reset volume here - let user control it
    }));
    setTimeRemaining(null);
    setColicModeProgress(0);
    
    // Haptic feedback if available
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
  }, [colicRampInterval, colicShushInterval]);
  
  const handleSoundSelect = useCallback((sound: Sound) => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    const targetVolume = playbackState.volume / 100;
    
    // Set loading state
    setPlaybackState(prev => ({
      ...prev,
      currentSound: sound,
      isLoading: true,
      isLoadingAudio: true,
      audioLoadError: null,
      audioRetryCount: 0,
      colicMode: false
    }));
    
    // Fade out current sound if playing, then load new sound and fade in
    if (playbackState.isPlaying) {
      fadeOut(audio, 300).then(() => {
        loadAudioFile(sound.audioFile);
        // Wait a bit for the new audio to load, then fade in
        setTimeout(() => {
          if (audioRef.current && playbackState.isPlaying) {
            fadeIn(audioRef.current, 600, targetVolume);
          }
        }, 100);
      });
    } else {
      loadAudioFile(sound.audioFile);
    }
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  }, [playbackState.isPlaying, playbackState.volume, fadeIn, fadeOut]);
  
  const loadAudioFile = useCallback(async (audioFile: string) => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    try {
      // Reset any previous errors
      setPlaybackState(prev => ({ 
        ...prev, 
        isLoadingAudio: true, 
        audioLoadError: null 
      }));
      
      // Create a new audio element to ensure fresh load
      audio.src = audioFile;
      
      // Wait for audio to load
      await new Promise<void>((resolve, reject) => {
        const handleCanPlay = () => {
          audio.removeEventListener('canplay', handleCanPlay);
          audio.removeEventListener('error', handleError);
          resolve();
        };
        
        const handleError = (error: any) => {
          audio.removeEventListener('canplay', handleCanPlay);
          audio.removeEventListener('error', handleError);
          reject(error);
        };
        
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('error', handleError);
        
        // Set a timeout for loading
        setTimeout(() => {
          audio.removeEventListener('canplay', handleCanPlay);
          audio.removeEventListener('error', handleError);
          reject(new Error('Audio loading timeout'));
        }, 10000); // 10 second timeout
      });
      
      // Successfully loaded
      setPlaybackState(prev => ({ 
        ...prev, 
        isLoading: false,
        isLoadingAudio: false,
        audioLoadError: null 
      }));
      
    } catch (error) {
      console.error('Failed to load audio:', error);
      const errorMessage = error instanceof Error 
        ? (error.message.includes('timeout') 
            ? 'Audio loading timed out. Please check your connection and try again.'
            : 'Failed to load audio file. Please check your internet connection.')
        : 'Unknown error occurred while loading audio.';
      
      setPlaybackState(prev => ({ 
        ...prev, 
        isLoading: false,
        isLoadingAudio: false,
        audioLoadError: errorMessage
      }));
    }
  }, []);
  
  const retryLoadAudio = useCallback(() => {
    if (!audioRef.current || !playbackState.currentSound) return;
    
    const retryCount = playbackState.audioRetryCount;
    if (retryCount >= 3) {
      setPlaybackState(prev => ({
        ...prev,
        audioLoadError: 'Maximum retry attempts reached. Please check your internet connection and restart the app.'
      }));
      return;
    }
    
    setPlaybackState(prev => ({
      ...prev,
      audioRetryCount: prev.audioRetryCount + 1,
      audioLoadError: null
    }));
    
    loadAudioFile(playbackState.currentSound.audioFile);
  }, [playbackState.currentSound, playbackState.audioRetryCount]);
  
  const handleVolumeChange = useCallback((newVolume: number) => {
    if (!audioRef.current) return;
    
    const clampedVolume = Math.max(0, Math.min(100, newVolume));
    audioRef.current.volume = clampedVolume / 100;
    
    setPlaybackState(prev => ({ ...prev, volume: clampedVolume }));
    
    // Show warning if volume too high
    if (clampedVolume > 70) {
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
    }
  }, []);
  
  const handleTimerChange = useCallback((timer: TimerOption) => {
    setPlaybackState(prev => ({ ...prev, timer }));
    
    if (timer !== 'continuous') {
      setTimeRemaining(timer * 60);
    } else {
      setTimeRemaining(null);
    }
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }
  }, []);

  const handleStopColicMode = useCallback(() => {
    // Clear intervals
    if (colicRampInterval) {
      clearInterval(colicRampInterval);
      setColicRampInterval(null);
    }
    if (colicShushInterval) {
      clearInterval(colicShushInterval);
      setColicShushInterval(null);
    }
    
    // Fade down to safe volume
    if (audioRef.current) {
      const safeVolume = 50; // Safe listening volume
      const currentVolume = playbackState.volume;
      
      console.log('Stopping colic mode - fading from', currentVolume, 'to', safeVolume, 'dB');
      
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
      }, 500); // Gradual fade over 5 seconds
    }
  }, [playbackState.volume, colicRampInterval, colicShushInterval]);
  
  const handleColicMode = useCallback(() => {
    if (!audioRef.current || !playbackState.currentSound || playbackState.colicMode) {
      console.log('Colic mode not started - conditions not met');
      return;
    }
    
    const audio = audioRef.current;
    const currentVolume = playbackState.volume;
    const targetVolume = 70; // Safe maximum for colic mode
    const rampDuration = 30; // 30 seconds to reach target volume
    
    console.log('=== COLIC MODE ACTIVATION ===');
    console.log('Current volume:', currentVolume, 'dB');
    console.log('Target volume:', targetVolume, 'dB');
    
    setPlaybackState(prev => ({ ...prev, colicMode: true }));
    
    // Clear any existing intervals first
    if (colicRampInterval) {
      console.log('Clearing existing ramp interval');
      clearInterval(colicRampInterval);
      setColicRampInterval(null);
    }
    if (colicShushInterval) {
      console.log('Clearing existing shush interval');
      clearInterval(colicShushInterval);
      setColicShushInterval(null);
    }
    
    // Set initial volume to current volume to ensure we start correctly
    audio.volume = currentVolume / 100;
    console.log('Set initial audio volume to:', audio.volume, '(' + currentVolume + 'dB)');
    
    // Ramp up volume over 30 seconds
    let currentTime = 0;
    const rampInterval = setInterval(() => {
      currentTime += 1;
      const progress = Math.min(currentTime / rampDuration, 1);
      
      // Calculate new volume with easing
      const newVolume = currentVolume + (targetVolume - currentVolume) * progress;
      const volumePercent = newVolume / 100;
      
      // Update both audio element and state
      audio.volume = volumePercent;
      setPlaybackState(prev => ({ 
        ...prev, 
        volume: Math.round(newVolume),
        colicMode: true 
      }));
      setColicModeProgress(progress * 100);
      
      console.log(`[${currentTime}s] Volume: ${Math.round(newVolume)}dB (${Math.round(volumePercent * 100)}%)`);
      
      if (currentTime >= rampDuration) {
        clearInterval(rampInterval);
        setColicRampInterval(null);
        
        console.log('🎉 Colic ramp complete - maintaining at 70dB');
        
        // Keep at target volume
        setColicShushInterval(setInterval(() => {
          console.log('Colic mode: maintaining volume at 70dB');
        }, 15000));
        
        // Auto-exit colic mode after 5 minutes for safety
        setTimeout(() => {
          console.log('Auto-stopping colic mode after 5 minutes');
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
  }, [playbackState.currentSound, playbackState.volume, playbackState.colicMode, colicRampInterval, colicShushInterval, handleStopColicMode]);
  
  return {
    playbackState,
    timeRemaining,
    colicModeProgress,
    loadingProgress,
    loadingStage,
    connectionStatus,
    isFadingOut,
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
    loadAudioFile
  };
};
