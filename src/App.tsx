import React, { useState, useEffect, useCallback } from 'react';
import { useEnhancedAudioPlayer } from './hooks/useEnhancedAudioPlayer';
import { useColicSoothe } from './hooks/useColicSoothe';
import { useVolumeMonitor } from './hooks/useVolumeMonitor';
import { useScheduledDimming } from './hooks/useScheduledDimming';
import { useNightLightMode } from './hooks/useNightLightMode';
import { useAgeRecommendations } from './hooks/useAgeRecommendations';
import { useUsageTimeTracker } from './hooks/useUsageTimeTracker';
import { useGestureControls } from './hooks/useGestureControls';
import { useUnifiedVolumeSafety } from './hooks/useUnifiedVolumeSafety';
import { useParentalControls } from './hooks/useParentalControls';
import { useCalibrationMode } from './hooks/useCalibrationMode';
import Header from './components/Header';
import ActiveSoundDisplay from './components/ActiveSoundDisplay';
import EnhancedVolumeSlider from './components/EnhancedVolumeSlider';
import EnhancedPlaybackControls from './components/EnhancedPlaybackControls';
import EnhancedTimerControl from './components/EnhancedTimerControl';
import SoundLibrary from './components/SoundLibrary';
import ColicSootheMode from './components/ColicSootheMode';
import SafetyFooter from './components/SafetyFooter';
import EmergencyStopModal from './components/EmergencyStopModal';
import SafetyGuidelines from './components/SafetyGuidelines';
import SettingsPanel from './components/SettingsPanel';
import EducationalTips from './components/EducationalTips';
import FloatingSettingsButton from './components/FloatingSettingsButton';
import SkipLinks from './components/SkipLinks';
import NotificationManager from './components/NotificationManager';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useNotifications } from './hooks/useNotifications';
import { SOUNDS } from './types/audio';
import { VolumeSafetyIndicator } from './components/VolumeSafetyIndicator';
import VolumeWarningToast from './components/VolumeWarningToast';
import { VolumeGestureIndicator } from './components/VolumeGestureIndicator';
import DistanceSafetyModal from './components/DistanceSafetyModal';
import UsageTimeDisplay from './components/UsageTimeDisplay';
import ParentalControlsModal from './components/ParentalControlsModal';
import CalibrationModal from './components/CalibrationModal';

function App() {
  const audioPlayer = useEnhancedAudioPlayer();
  const { notifications, addNotification, removeNotification } = useNotifications();
  const { isNightLightMode, toggleNightLightMode } = useNightLightMode();
  const { babyAge, setBabyAge, getMaxVolumeForAge, getRecommendedVolumeForAge } = useAgeRecommendations();
  const { getVolumeSafetyInfo } = useUnifiedVolumeSafety();
  const parentalControls = useParentalControls();
  const calibration = useCalibrationMode();
  
  // Initialize Usage Time Tracker
  const usageTimeTracker = useUsageTimeTracker({
    isPlaying: audioPlayer.playbackState.isPlaying,
    babyAge: babyAge,
    onDailyLimitReached: () => {
      addNotification('Daily usage limit reached - taking a break is recommended', 'warning', 5000);
      audioPlayer.handleStop();
    },
    onSessionLimitReached: () => {
      addNotification('Session limit reached - please take a break', 'warning', 5000);
      audioPlayer.handleStop();
    },
    onWarningThreshold: (minutesUsed, limit) => {
      addNotification(`Approaching usage limit: ${minutesUsed} minutes used`, 'warning', 3000);
    }
  });
  
  // Get current volume safety information for use in components
  const currentVolumeSafety = getVolumeSafetyInfo(audioPlayer.playbackState.volume);
  
  // Initialize Colic Soothe Mode
  const colicSoothe = useColicSoothe({
    onVolumeChange: audioPlayer.handleVolumeChange,
    currentVolume: audioPlayer.playbackState.volume,
  });
  
  // Initialize Volume Monitor for prolonged high volume alerts
  const volumeMonitor = useVolumeMonitor({
    volume: audioPlayer.playbackState.volume,
    isPlaying: audioPlayer.playbackState.isPlaying,
    threshold: 50, // 50% volume threshold (AAP compliant)
    alertDelay: 10, // Alert after 10 minutes (earlier warning)
    reAlertInterval: 5, // Re-alert every 5 minutes (more frequent)
  });
  
  // Initialize Scheduled Dimming
  const scheduledDimming = useScheduledDimming();
  
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showColicConfirmation, setShowColicConfirmation] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSafetyGuidelines, setShowSafetyGuidelines] = useState(false);
  const [showEducationalTips, setShowEducationalTips] = useState(false);
  const [showDistanceSafety, setShowDistanceSafety] = useState(false);
  const [showParentalControls, setShowParentalControls] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);
  const [pendingSound, setPendingSound] = useState<any>(null);
  const [headerDimmed, setHeaderDimmed] = useState(false);
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [quickStartSound, setQuickStartSound] = useState<any>(null);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  
  // Settings state - Dark mode enforced for 3 AM usability
  const [settings, setSettings] = useState({
    theme: 'dark' as 'dark',
    nightMode: true,
    defaultVolume: 50,
    timerPreset: null as number | null
  });
  
  // Gesture controls state with localStorage persistence
  const [gestureControlsEnabled, setGestureControlsEnabled] = useState(() => {
    const saved = localStorage.getItem('gestureControlsEnabled');
    return saved !== null ? JSON.parse(saved) : true; // Default: ON
  });
  
  // Theme locked to dark for 3 AM usability
  const handleThemeChange = useCallback((theme: 'dark') => {
    // Always enforce dark mode
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light-theme');
    document.body.classList.add('dark');
    document.body.classList.remove('light-theme');
  }, []);
  
  // Initialize dark theme on app start (runs once)
  useEffect(() => {
    handleThemeChange('dark');
  }, [handleThemeChange]);

  // Apply night light mode to document root when it changes
  useEffect(() => {
    if (isNightLightMode) {
      document.documentElement.setAttribute('data-night-light', 'true');
    } else {
      document.documentElement.removeAttribute('data-night-light');
    }
  }, [isNightLightMode]);

  // Load Quick Start data from localStorage (runs once on mount)
  useEffect(() => {
    const lastPlayedSoundId = localStorage.getItem('alora_lastPlayedSoundId');
    const lastVolume = localStorage.getItem('alora_lastVolume');

    if (lastPlayedSoundId) {
      const sound = SOUNDS.find(s => s.id === lastPlayedSoundId);
      if (sound) {
        setQuickStartSound(sound);
        setShowQuickStart(true);
      }
    }

    if (lastVolume) {
      const vol = parseInt(lastVolume);
      if (!isNaN(vol)) {
        audioPlayer.handleVolumeChange(vol);
        setSettings(prev => ({ ...prev, defaultVolume: vol }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Auto-play when audio loading completes
  useEffect(() => {
    // Only trigger when shouldAutoPlay is true and loading completes
    if (shouldAutoPlay && !audioPlayer.playbackState.isLoadingAudio) {
      // Small delay to ensure audio element is fully ready
      const playTimeout = setTimeout(() => {
        if (audioPlayer.playbackState.currentSound && !audioPlayer.playbackState.isPlaying) {
          audioPlayer.handlePlay();
        }
        setShouldAutoPlay(false);
      }, 100); // Increased from 50ms to 100ms for reliability
      
      return () => clearTimeout(playTimeout); // Cleanup on unmount/re-run
    }
  }, [shouldAutoPlay, audioPlayer.playbackState.isLoadingAudio]);


  // Header dimming effect
  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastInteraction > 10000) {
        setHeaderDimmed(true);
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [lastInteraction]);
  
  const handleInteraction = () => {
    setLastInteraction(Date.now());
    setHeaderDimmed(false);
  };
  
  const handleEmergencyStop = () => {
    audioPlayer.handleEmergencyStop();
    setShowEmergencyModal(false);
    addNotification('Emergency stop activated', 'info', 2000);
  };
  
  const handleColicModeClick = () => {
    if (audioPlayer.playbackState.isPlaying && !audioPlayer.playbackState.colicMode) {
      setShowColicConfirmation(true);
    }
  };
  
  const handleColicConfirmation = () => {
    setShowColicConfirmation(false);
    audioPlayer.handleColicMode();
    addNotification('Colic mode activated - volume will gradually increase', 'success', 3000);
  };
  
  const handleSettingsToggle = () => {
    setShowSettings(!showSettings);
  };

  const handleNightModeToggle = () => {
    toggleNightLightMode();
  };
  
  const handleDefaultVolumeChange = (volume: number) => {
    const clampedVolume = parentalControls.clampVolume(volume);
    setSettings(prev => ({ ...prev, defaultVolume: clampedVolume }));
    audioPlayer.handleVolumeChange(clampedVolume);
    
    // Show notification if volume was clamped
    if (clampedVolume !== volume && parentalControls.settings.maxVolumeLock) {
      addNotification(`Volume limited to ${clampedVolume}% by parental controls`, 'info', 3000);
    }
  };

  // Volume change handler with parental controls
  const handleVolumeChange = useCallback((volume: number) => {
    const clampedVolume = parentalControls.clampVolume(volume);
    audioPlayer.handleVolumeChange(clampedVolume);
    
    // Show notification if volume was clamped
    if (clampedVolume !== volume && parentalControls.settings.maxVolumeLock) {
      addNotification(`Volume limited to ${clampedVolume}% by parental controls`, 'info', 3000);
    }
  }, [audioPlayer, parentalControls, addNotification]);
  
  const handleTimerPresetSelect = (preset: number | null) => {
    setSettings(prev => ({ ...prev, timerPreset: preset }));
    if (preset) {
      audioPlayer.handleTimerChange(preset as 15 | 30 | 60);
    } else {
      audioPlayer.handleTimerChange('continuous');
    }
  };
  
  // Handle volume warning toast actions
  const handleReduceVolume = useCallback(() => {
    audioPlayer.handleVolumeChange(45);
    addNotification('Volume reduced to 45% for safety', 'success', 3000);
  }, [audioPlayer, addNotification]);
  
  // Auto-enable night mode based on schedule (unless manually overridden)
  useEffect(() => {
    if (scheduledDimming.shouldAutoEnable && !isNightLightMode) {
      toggleNightLightMode();
    }
  }, [scheduledDimming.shouldAutoEnable, isNightLightMode, toggleNightLightMode]);
  
  // Handle gesture controls toggle with localStorage persistence
  const handleGestureControlsChange = useCallback((enabled: boolean) => {
    setGestureControlsEnabled(enabled);
    localStorage.setItem('gestureControlsEnabled', JSON.stringify(enabled));
  }, []);
  
  // Handle volume change from gestures with screen reader announcement
  const handleGestureVolumeChange = useCallback((delta: number) => {
    const newVolume = Math.max(0, Math.min(100, audioPlayer.playbackState.volume + delta));
    audioPlayer.handleVolumeChange(newVolume);
    
    // Announce volume change for screen readers
    const announcement = `Volume ${newVolume}%`;
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.textContent = announcement;
    document.body.appendChild(liveRegion);
    setTimeout(() => document.body.removeChild(liveRegion), 1000);
  }, [audioPlayer]);
  
  // Initialize gesture controls
  const gestureState = useGestureControls({
    enabled: gestureControlsEnabled,
    onVolumeChange: handleGestureVolumeChange,
    minSwipeDistance: 50,
    volumeStep: 5,
  });
  
  // Quick Start handler
  const handleQuickStart = useCallback(() => {
    if (quickStartSound) {
      audioPlayer.handleSoundSelect(quickStartSound);
      setShouldAutoPlay(true);
      setShowQuickStart(false);
      addNotification(`Resuming ${quickStartSound.name}`, 'success', 2000);
    }
  }, [quickStartSound, audioPlayer, addNotification]);
  
  // Distance safety check handlers
  const handleDistanceSafetyConfirm = useCallback(() => {
    if (pendingSound) {
      audioPlayer.handleSoundSelect(pendingSound);
      setShouldAutoPlay(true);
      addNotification(`Playing ${pendingSound.name}`, 'success', 2000);
      setPendingSound(null);
      setShowDistanceSafety(false);
    }
  }, [pendingSound, audioPlayer, addNotification]);

  const handleDistanceSafetyCancel = useCallback(() => {
    setPendingSound(null);
    setShowDistanceSafety(false);
  }, []);

  const handleDistanceSafetySkip = useCallback(() => {
    if (pendingSound) {
      audioPlayer.handleSoundSelect(pendingSound);
      setShouldAutoPlay(true);
      addNotification(`Playing ${pendingSound.name}`, 'success', 2000);
      setPendingSound(null);
      setShowDistanceSafety(false);
    }
  }, [pendingSound, audioPlayer, addNotification]);

  // Simple sound selection with localStorage save and distance safety check
  const handleSoundSelect = useCallback((sound: any) => {
    // Check if distance safety was already confirmed this session
    const lastConfirmation = localStorage.getItem('alora-distance-safety-date');
    const today = new Date().toDateString();
    const wasConfirmedToday = lastConfirmation && new Date(lastConfirmation).toDateString() === today;
    
    if (wasConfirmedToday) {
      // Safety already confirmed, proceed directly
      localStorage.setItem('alora_lastPlayedSoundId', sound.id);
      localStorage.setItem('alora_lastVolume', audioPlayer.playbackState.volume.toString());
      localStorage.setItem('alora_lastTimer', String(audioPlayer.playbackState.timer));
      
      audioPlayer.handleSoundSelect(sound);
      setShouldAutoPlay(true);
      addNotification(`Playing ${sound.name}`, 'success', 2000);
    } else {
      // Show distance safety modal
      setPendingSound(sound);
      setShowDistanceSafety(true);
    }
  }, [audioPlayer, addNotification]);
  
  // Handle global click for emergency stop during colic mode
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (audioPlayer.playbackState.colicMode) {
        audioPlayer.handleEmergencyStop();
      }
    };
    
    if (audioPlayer.playbackState.colicMode) {
      document.addEventListener('click', handleGlobalClick);
      return () => document.removeEventListener('click', handleGlobalClick);
    }
  }, [audioPlayer.playbackState.colicMode, audioPlayer]);

  return (
    <ErrorBoundary
      onRetry={() => {
        window.location.reload();
      }}
      onGoHome={() => {
        window.location.href = '/';
      }}
      showHomeButton={true}
      enableAutoRetry={true}
      retryDelay={5000}
    >
      <div 
        className="min-h-screen min-h-dvh bg-gradient-to-br from-navy-twilight to-deep-horizon text-cloud-whisper font-primary overflow-hidden fade-in safe-area-left safe-area-right"
        onClick={handleInteraction}
        role="application"
        aria-label="Alora Baby Sleep and Colic Relief Application"
        data-night-light={isNightLightMode ? 'true' : 'false'}
      >
        {/* Skip Links */}
        <SkipLinks />
      
        {/* Header */}
        <header role="banner">
          <Header 
            dimmed={headerDimmed}
            onDimToggle={handleInteraction}
            showSettings={showSettings}
            onSettingsToggle={handleSettingsToggle}
            onSafetyGuidelinesToggle={() => setShowSafetyGuidelines(true)}
            onEducationalTipsToggle={() => setShowEducationalTips(true)}
            isNightLightMode={isNightLightMode}
            onNightLightToggle={toggleNightLightMode}
          />
        </header>

        <main 
          id="main-content"
          className="max-w-md mx-auto min-h-screen min-h-dvh flex flex-col relative"
          role="main"
        >
          
          {/* Colic Mode Progress Bar */}
          {audioPlayer.playbackState.colicMode && (
            <section aria-labelledby="colic-mode-heading" className="px-4 py-2 mt-4">
              <div className="bg-card p-4 glow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h3 id="colic-mode-heading" className="text-base font-bold text-status-danger pulse-gentle">
                      🌙 Colic Soothing Mode
                    </h3>
                    <span className="text-sm px-3 py-1 bg-status-danger/20 text-status-danger rounded-full font-medium border border-status-danger/30">
                      ACTIVE
                    </span>
                  </div>
                  <div className="text-right" aria-live="polite">
                    <div className="text-lg font-bold text-status-danger">
                      {audioPlayer.colicModeProgress.toFixed(0)}%
                    </div>
                    <div className="text-xs text-text-secondary">
                      {audioPlayer.playbackState.volume}dB
                    </div>
                  </div>
                </div>
                <div 
                  className="w-full bg-bg-interactive rounded-full h-4 mb-3 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={audioPlayer.colicModeProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Colic mode progress"
                >
                  <div 
                    className="bg-gradient-to-r from-status-danger to-amber-glow h-4 rounded-full transition-all duration-1000 ease-out glow"
                    style={{ width: `${audioPlayer.colicModeProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-text-secondary">
                  <span>Starting volume</span>
                  <span className="font-medium text-status-accent">
                    {audioPlayer.playbackState.volume < 65 ? 'Ramping up...' : 'Target reached!'}
                  </span>
                  <span>70dB target</span>
                </div>
              </div>
            </section>
          )}

          {/* Main Content */}
          <div className="flex-1 flex flex-col space-y-8 px-4 pb-24 overflow-y-auto" role="main">
            {/* Quick Start Button - 3 AM Usability Feature */}
            {showQuickStart && quickStartSound && (
              <div className="px-2 pt-4">
                <button
                  onClick={handleQuickStart}
                  className="w-full bg-gradient-to-r from-aqua-calm to-status-accent text-white font-bold text-xl py-8 px-8 rounded-2xl shadow-2xl hover:opacity-90 transition-opacity touch-target-large"
                  style={{ minHeight: '80px' }}
                  aria-label={`Resume last sound: ${quickStartSound.name}`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <img
                      src="/icons/play-button.png"
                      alt="Play"
                      className="w-16 h-16 object-contain drop-shadow-lg"
                    />
                    <span className="text-2xl">Resume {quickStartSound.name}</span>
                    <span className="text-base opacity-90">Quick Start</span>
                  </div>
                </button>
              </div>
            )}
            {/* Active Sound Display */}
            <ActiveSoundDisplay 
              currentSound={audioPlayer.playbackState.currentSound}
              isPlaying={audioPlayer.playbackState.isPlaying}
              isLoading={audioPlayer.playbackState.isLoading}
              isLoadingAudio={audioPlayer.playbackState.isLoadingAudio}
              audioLoadingSound={audioPlayer.playbackState.currentSound}
              error={audioPlayer.playbackState.audioLoadError}
              loadingProgress={audioPlayer.loadingProgress}
              loadingStage={audioPlayer.loadingStage}
              retryCount={audioPlayer.playbackState.audioRetryCount}
              maxRetries={5}
              onRetry={audioPlayer.retryLoadAudio}
            />
            
            {/* Volume and Playback Controls */}
            <section
              id="volume-control"
              aria-labelledby="playback-controls-heading"
              className="bg-card p-8 glow"
              role="region"
            >
              <h2 id="playback-controls-heading" className="sr-only">Playback Controls</h2>
              <EnhancedVolumeSlider
                volume={audioPlayer.playbackState.volume}
                onVolumeChange={handleVolumeChange}
                isLoading={audioPlayer.playbackState.isLoadingAudio}
                isLoadingAudio={audioPlayer.playbackState.isLoadingAudio}
                maxVolumeForAge={parentalControls.getMaxAllowedVolume()}
                recommendedVolumeForAge={getRecommendedVolumeForAge}
                babyAge={babyAge}
              />
              
              <EnhancedPlaybackControls
                isPlaying={audioPlayer.playbackState.isPlaying}
                onPlay={audioPlayer.handlePlay}
                onStop={audioPlayer.handleStop}
                onEmergencyStop={() => setShowEmergencyModal(true)}
                isLoading={audioPlayer.playbackState.isLoadingAudio}
                loadingProgress={audioPlayer.loadingProgress}
                retryCount={audioPlayer.playbackState.audioRetryCount}
                maxRetries={5}
                onRetry={audioPlayer.retryLoadAudio}
              />
            </section>
            
            {/* Volume Safety Monitor */}
            {audioPlayer.playbackState.isPlaying && (
              <section 
                aria-labelledby="volume-safety-heading"
                className="px-2"
                role="region"
              >
                <h2 id="volume-safety-heading" className="sr-only">Volume Safety Monitor</h2>
                <VolumeSafetyIndicator 
                  isPlaying={audioPlayer.playbackState.isPlaying}
                  currentVolume={audioPlayer.playbackState.volume}
                  volumeSafetyInfo={currentVolumeSafety}
                />
              </section>
            )}
            
            {/* Timer Control */}
            <section aria-labelledby="timer-control-heading">
              <h2 id="timer-control-heading" className="sr-only">Timer Control</h2>
              <EnhancedTimerControl
                timer={audioPlayer.playbackState.timer}
                timeRemaining={audioPlayer.timeRemaining}
                isFadingOut={audioPlayer.isFadingOut}
                onTimerChange={audioPlayer.handleTimerChange}
                isLoading={audioPlayer.playbackState.isLoadingAudio}
                loadingProgress={audioPlayer.loadingProgress}
                retryCount={audioPlayer.playbackState.audioRetryCount}
                maxRetries={5}
                onRetry={audioPlayer.retryLoadAudio}
              />
            </section>

            {/* Usage Time Display */}
            {audioPlayer.playbackState.isPlaying && (
              <section 
                aria-labelledby="usage-time-heading"
                className="px-2"
                role="region"
              >
                <h2 id="usage-time-heading" className="sr-only">Usage Time Monitor</h2>
                <UsageTimeDisplay
                  todayUsage={usageTimeTracker.todayUsage}
                  sessionUsage={usageTimeTracker.sessionUsage}
                  dailyLimit={usageTimeTracker.limits.dailyLimit}
                  sessionLimit={usageTimeTracker.limits.sessionLimit}
                  isApproachingLimit={usageTimeTracker.isApproachingLimit}
                  hasExceededLimit={usageTimeTracker.hasExceededLimit}
                  formatTime={usageTimeTracker.formatTime}
                />
              </section>
            )}

            {/* Sound Library */}
            <section 
              id="sound-library"
              aria-labelledby="sound-library-heading"
              role="region"
              aria-label="Sound Library"
            >
              <h2 id="sound-library-heading" className="text-2xl font-comfortaa font-bold text-cloud-whisper mb-6 px-2">
                Sound Library
              </h2>
              <SoundLibrary
                sounds={SOUNDS}
                currentSound={audioPlayer.playbackState.currentSound}
                onSoundSelect={handleSoundSelect}
                isLoading={audioPlayer.playbackState.isLoading}
                isLoadingAudio={audioPlayer.playbackState.isLoadingAudio}
                error={audioPlayer.playbackState.audioLoadError}
                onRetry={audioPlayer.retryLoadAudio}
                onAudioRetry={audioPlayer.retryLoadAudio}
              />
            </section>
          </div>
        </main>

        {/* Floating Settings Button - Quick Access */}
        <FloatingSettingsButton
          onClick={handleSettingsToggle}
          isActive={showSettings}
        />

        {/* Fixed Bottom Elements */}
        <footer role="contentinfo" className="fixed bottom-0 left-0 right-0 max-w-md mx-auto safe-area-bottom z-20">
          <div className="px-4 pb-4 space-y-4 colic-soothe-container bg-gradient-to-t from-navy-twilight via-navy-twilight to-transparent pt-4">
            <ColicSootheMode
              state={colicSoothe.state}
              onToggle={colicSoothe.toggleColicSoothe}
              isPlaying={audioPlayer.playbackState.isPlaying}
              getPhaseLabel={colicSoothe.getPhaseLabel}
              formatTimeRemaining={colicSoothe.formatTimeRemaining}
            />

            <SafetyFooter />
          </div>
        </footer>
        
        {/* Emergency Stop Modal */}
        <EmergencyStopModal
          isOpen={showEmergencyModal}
          onClose={() => setShowEmergencyModal(false)}
          onStop={handleEmergencyStop}
        />
        
        {/* Settings Panel */}
        <SettingsPanel
          volume={settings.defaultVolume}
          onVolumeChange={handleDefaultVolumeChange}
          theme={settings.theme}
          onThemeChange={handleThemeChange}
          nightMode={isNightLightMode}
          onNightModeToggle={handleNightModeToggle}
          timerPresets={[15, 30, 60]}
          selectedPreset={settings.timerPreset}
          onTimerPresetSelect={handleTimerPresetSelect}
          babyAge={babyAge}
          onBabyAgeChange={setBabyAge}
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          scheduledDimming={scheduledDimming.config}
          onScheduledDimmingChange={scheduledDimming.updateConfig}
          isWithinSchedule={scheduledDimming.isWithinSchedule}
          gestureControls={gestureControlsEnabled}
          onGestureControlsChange={handleGestureControlsChange}
          onParentalControlsToggle={() => setShowParentalControls(true)}
          onCalibrationToggle={() => setShowCalibration(true)}
        />
        
        {/* Volume Gesture Indicator */}
        <VolumeGestureIndicator
          visible={gestureState.showIndicator}
          volume={audioPlayer.playbackState.volume}
          volumeDelta={gestureState.volumeDelta}
        />
        
        {/* Educational Tips Modal */}
        <EducationalTips
          isOpen={showEducationalTips}
          onClose={() => setShowEducationalTips(false)}
        />
        
        {/* Colic Mode Confirmation Modal */}
        {showColicConfirmation && (
          <div 
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            role="dialog"
            aria-labelledby="colic-modal-title"
            aria-modal="true"
          >
            <div className="bg-background-elevated rounded-xl p-6 max-w-sm mx-auto">
              <h3 id="colic-modal-title" className="text-xl font-comfortaa font-semibold mb-4">
                Colic Soothe Mode
              </h3>
              <p className="text-neutral-100 mb-6 leading-relaxed">
                This mode gradually increases volume to comfort your baby. 
                You can stop it anytime by tapping the screen.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowColicConfirmation(false)}
                  className="flex-1 py-3 px-4 bg-background-interactive rounded-lg font-medium"
                  aria-label="Cancel colic mode activation"
                >
                  Cancel
                </button>
                <button
                  onClick={handleColicConfirmation}
                  className="flex-1 py-3 px-4 bg-semantic-danger rounded-lg font-semibold"
                  aria-label="Start colic soothing mode"
                >
                  Start
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Distance Safety Modal */}
        <DistanceSafetyModal
          isOpen={showDistanceSafety}
          onConfirm={handleDistanceSafetyConfirm}
          onCancel={handleDistanceSafetyCancel}
          onSkip={handleDistanceSafetySkip}
          soundName={pendingSound?.name}
        />
        
        {/* Parental Controls Modal */}
        <ParentalControlsModal
          isOpen={showParentalControls}
          onClose={() => setShowParentalControls(false)}
        />
        
        {/* Calibration Modal */}
        <CalibrationModal
          isOpen={showCalibration}
          onClose={() => setShowCalibration(false)}
        />
        
        {/* Notification System */}
        <NotificationManager 
          notifications={notifications}
          onRemove={removeNotification}
        />
        
        {/* Volume Warning Toast */}
        <VolumeWarningToast
          isVisible={volumeMonitor.showAlert}
          minutesElapsed={volumeMonitor.minutesElapsed}
          onDismiss={volumeMonitor.dismissAlert}
          onReduceVolume={handleReduceVolume}
          autoDismissDelay={30000}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
