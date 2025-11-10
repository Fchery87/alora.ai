import React, { useEffect } from 'react';
import { Volume2, VolumeX, Clock, Moon, Sun, Monitor, Settings, ChevronUp, Baby, Hand, Shield } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';
import { BabyAge } from '../hooks/useAgeRecommendations';

interface ScheduledDimmingConfig {
  enabled: boolean;
  startHour: number;
  endHour: number;
}

interface SettingsPanelProps {
  volume: number;
  onVolumeChange: (volume: number) => void;
  theme: 'auto' | 'dark' | 'light';
  onThemeChange: (theme: 'auto' | 'dark' | 'light') => void;
  nightMode: boolean;
  onNightModeToggle: () => void;
  timerPresets: number[];
  selectedPreset: number | null;
  onTimerPresetSelect: (preset: number | null) => void;
  babyAge: BabyAge;
  onBabyAgeChange: (age: BabyAge) => void;
  isOpen: boolean;
  onClose: () => void;
  isLoading?: boolean;
  scheduledDimming?: ScheduledDimmingConfig;
  onScheduledDimmingChange?: (config: Partial<ScheduledDimmingConfig>) => void;
  isWithinSchedule?: boolean;
  gestureControls?: boolean;
  onGestureControlsChange?: (enabled: boolean) => void;
  onParentalControlsToggle?: () => void;
  onCalibrationToggle?: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  volume,
  onVolumeChange,
  theme,
  onThemeChange,
  nightMode,
  onNightModeToggle,
  timerPresets,
  selectedPreset,
  onTimerPresetSelect,
  babyAge,
  onBabyAgeChange,
  isOpen,
  onClose,
  isLoading = false,
  scheduledDimming,
  onScheduledDimmingChange,
  isWithinSchedule = false,
  gestureControls = true,
  onGestureControlsChange,
  onParentalControlsToggle,
  onCalibrationToggle,
}) => {
  // Handle escape key and trap focus
  useEffect(() => {
    if (isOpen) {
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ease-in-out"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Bottom Sheet */}
      <div 
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ease-out safe-area-bottom ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        role="dialog"
        aria-labelledby="settings-title"
        aria-modal="true"
        id="settings-panel"
      >
        <div className="bg-background-elevated rounded-t-2xl shadow-2xl border-t border-border/20 max-h-[85vh] overflow-hidden">
          {/* Handle and Header */}
          <div className="flex flex-col items-center p-4 border-b border-border/10">
            {/* Drag Handle */}
            <div className="w-12 h-1 bg-neutral-500 rounded-full mb-4" aria-hidden="true" />
            
            {/* Header with larger, more prominent icon */}
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-aqua-calm/20 rounded-full flex items-center justify-center">
                  <Settings className="w-6 h-6 text-aqua-calm" aria-hidden="true" />
                </div>
                <h2 id="settings-title" className="text-xl font-comfortaa font-semibold text-text-primary">
                  Settings
                </h2>
              </div>
              
              {/* Collapsible indicator */}
              <button 
                onClick={onClose}
                className="touch-target-min flex items-center justify-center hover:bg-neutral-100/10 rounded-lg transition-colors p-2"
                aria-label="Close settings"
                type="button"
              >
                <ChevronUp className="w-5 h-5 text-text-secondary" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(85vh-120px)] p-4 space-y-6">
          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-background-elevated/80 backdrop-blur-sm rounded-t-2xl flex items-center justify-center z-10">
              <LoadingSpinner size="lg" />
            </div>
          )}

            {/* Volume Control - Enhanced for mobile */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                  {volume === 0 ? (
                    <VolumeX className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                  )}
                </div>
                <h3 className="text-lg font-medium text-text-primary font-montserrat">Default Volume</h3>
              </div>
              <div className="space-y-3">
                <label htmlFor="volume-slider" className="sr-only">
                  Set default volume from 0 to 100 percent
                </label>
                <div className="relative">
                  <input
                    id="volume-slider"
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => onVolumeChange(parseInt(e.target.value))}
                    className="w-full h-3 bg-neutral-700 rounded-lg appearance-none cursor-pointer slider touch-target-large"
                    style={{
                      background: `linear-gradient(to right, #6b7280 0%, #6b7280 ${volume}%, #374151 ${volume}%, #374151 100%)`
                    }}
                    aria-label={`Volume: ${volume}%`}
                    aria-describedby="volume-description"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={volume}
                    aria-valuetext={`${volume} percent`}
                  />
                </div>
                <div id="volume-description" className="flex justify-between text-sm text-text-muted font-medium">
                  <span aria-label="Minimum volume">0%</span>
                  <span className="text-text-primary text-lg font-bold font-montserrat" aria-live="polite">{volume}%</span>
                  <span aria-label="Maximum volume">100%</span>
                </div>
              </div>
            </div>

            {/* Baby's Age - Enhanced for mobile */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                  <Baby className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-medium text-text-primary font-montserrat">Baby's Age</h3>
              </div>
              <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20">
                <div className="space-y-3">
                  <label htmlFor="baby-age-select" className="text-text-muted text-sm">
                    Select your baby's age for personalized sound recommendations
                  </label>
                  <select
                    id="baby-age-select"
                    value={babyAge}
                    onChange={(e) => onBabyAgeChange(e.target.value as BabyAge)}
                    className="w-full bg-background-elevated border border-neutral-500/30 rounded-lg px-4 py-3 text-text-primary font-montserrat focus:outline-none focus:ring-2 focus:ring-aqua-calm touch-target-large"
                    aria-label="Select baby's age range"
                  >
                    <option value="not-specified">Not specified</option>
                    <option value="0-3">0-3 months (Newborn)</option>
                    <option value="3-6">3-6 months</option>
                    <option value="6-12">6-12 months</option>
                    <option value="12+">12+ months (Toddler)</option>
                  </select>
                  {babyAge !== 'not-specified' && (
                    <p className="text-xs text-aqua-calm mt-2 flex items-start gap-2">
                      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span>Recommended sounds will be highlighted in the library</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Theme Settings - Enhanced for mobile */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-text-primary font-montserrat mb-4">Theme</h3>
              <div className="space-y-3">
                {[
                  { value: 'auto' as const, label: 'Auto (System)', icon: Monitor },
                  { value: 'dark' as const, label: 'Dark', icon: Moon },
                  { value: 'light' as const, label: 'Light', icon: Sun }
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onThemeChange(value)}
                    className={`w-full touch-target-large flex items-center gap-4 p-4 rounded-xl transition-all duration-200 mobile-button-spacing ${
                      theme === value 
                        ? 'bg-aqua-calm/20 border-2 border-aqua-calm/40 text-aqua-calm shadow-lg transform scale-[1.02]' 
                        : 'bg-background-interactive hover:bg-neutral-700/50 text-text-primary border-2 border-transparent hover:border-neutral-500/30'
                    }`}
                    aria-pressed={theme === value}
                    aria-describedby={`theme-${value}-description`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      theme === value ? 'bg-aqua-calm/30' : 'bg-neutral-500/20'
                    }`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="font-medium text-lg font-montserrat">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Night Mode - Enhanced for mobile */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                  <Moon className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-medium text-text-primary font-montserrat">Night Mode</h3>
              </div>
              
              <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-text-primary font-medium font-montserrat">Enable Night Mode</p>
                    <p className="text-text-muted text-sm mt-1">
                      Reduce screen brightness for bedtime use
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onNightModeToggle}
                    className={`relative inline-flex touch-target-min w-14 h-8 items-center rounded-full transition-all duration-300 ${
                      nightMode ? 'bg-aqua-calm shadow-lg' : 'bg-neutral-600'
                    }`}
                    aria-label={`Toggle night mode ${nightMode ? 'on' : 'off'}`}
                    aria-pressed={nightMode}
                    role="switch"
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                        nightMode ? 'translate-x-7' : 'translate-x-1'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Gesture Controls - Swipe to adjust volume */}
            {onGestureControlsChange && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                    <Hand className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-text-primary font-montserrat">Gesture Controls</h3>
                </div>
                
                <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-text-primary font-medium font-montserrat">Swipe to Adjust Volume</p>
                      <p className="text-text-muted text-sm mt-1">
                        Swipe up/down anywhere on screen (±5% per swipe)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onGestureControlsChange(!gestureControls)}
                      className={`relative inline-flex touch-target-min w-14 h-8 items-center rounded-full transition-all duration-300 ${
                        gestureControls ? 'bg-aqua-calm shadow-lg' : 'bg-neutral-600'
                      }`}
                      aria-label={`Toggle gesture controls ${gestureControls ? 'on' : 'off'}`}
                      aria-pressed={gestureControls}
                      role="switch"
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                          gestureControls ? 'translate-x-7' : 'translate-x-1'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  {gestureControls && (
                    <div className="flex items-start gap-2 mt-3 p-3 bg-aqua-calm/10 rounded-lg border border-aqua-calm/20">
                      <svg className="w-5 h-5 text-aqua-calm flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <p className="text-xs text-aqua-calm">
                        Perfect for one-handed volume control in dark rooms without looking at the screen
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Parental Controls */}
            {onParentalControlsToggle && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-semantic-accent/20 rounded-full flex items-center justify-center">
                    <Shield className="w-6 h-6 text-semantic-accent" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-text-primary font-montserrat">Parental Controls</h3>
                </div>
                
                <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text-primary font-medium font-montserrat">Volume Limits & Security</p>
                      <p className="text-xs text-text-secondary mt-1">
                        Set maximum volume limits and PIN protection
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onParentalControlsToggle}
                      className="px-4 py-2 bg-semantic-accent text-white rounded-lg font-medium hover:bg-semantic-accent/90 transition-colors touch-target-min"
                      aria-label="Open parental controls"
                    >
                      Configure
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Sound Calibration */}
            {onCalibrationToggle && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-semantic-warning/20 rounded-full flex items-center justify-center">
                    <Settings className="w-6 h-6 text-semantic-warning" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-text-primary font-montserrat">Sound Calibration</h3>
                </div>
                
                <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text-primary font-medium font-montserrat">Device Calibration</p>
                      <p className="text-xs text-text-secondary mt-1">
                        Calibrate your device for accurate dB levels
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onCalibrationToggle}
                      className="px-4 py-2 bg-semantic-warning text-white rounded-lg font-medium hover:bg-semantic-warning/90 transition-colors touch-target-min"
                      aria-label="Open sound calibration"
                    >
                      Calibrate
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Auto Night Mode Scheduling */}
            {scheduledDimming && onScheduledDimmingChange && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-text-primary font-montserrat">Auto Night Mode</h3>
                </div>
                
                <div className="bg-background-interactive rounded-xl p-4 border border-neutral-500/20 space-y-4">
                  {/* Enable/Disable Toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text-primary font-medium font-montserrat">Schedule Night Mode</p>
                      <p className="text-text-muted text-sm mt-1">
                        Automatically enable during nighttime hours
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onScheduledDimmingChange({ enabled: !scheduledDimming.enabled })}
                      className={`relative inline-flex touch-target-min w-14 h-8 items-center rounded-full transition-all duration-300 ${
                        scheduledDimming.enabled ? 'bg-aqua-calm shadow-lg' : 'bg-neutral-600'
                      }`}
                      aria-label={`Toggle auto night mode ${scheduledDimming.enabled ? 'on' : 'off'}`}
                      aria-pressed={scheduledDimming.enabled}
                      role="switch"
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                          scheduledDimming.enabled ? 'translate-x-7' : 'translate-x-1'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Time Range Pickers */}
                  {scheduledDimming.enabled && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        {/* Start Time */}
                        <div>
                          <label htmlFor="start-time" className="block text-sm font-medium text-text-muted mb-2">
                            From
                          </label>
                          <select
                            id="start-time"
                            value={scheduledDimming.startHour}
                            onChange={(e) => onScheduledDimmingChange({ startHour: parseInt(e.target.value) })}
                            className="w-full bg-background-elevated border border-neutral-500/30 rounded-lg px-3 py-2 text-text-primary font-montserrat focus:outline-none focus:ring-2 focus:ring-aqua-calm touch-target-min"
                            aria-label="Select start time for auto night mode"
                          >
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i}>
                                {i.toString().padStart(2, '0')}:00
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* End Time */}
                        <div>
                          <label htmlFor="end-time" className="block text-sm font-medium text-text-muted mb-2">
                            To
                          </label>
                          <select
                            id="end-time"
                            value={scheduledDimming.endHour}
                            onChange={(e) => onScheduledDimmingChange({ endHour: parseInt(e.target.value) })}
                            className="w-full bg-background-elevated border border-neutral-500/30 rounded-lg px-3 py-2 text-text-primary font-montserrat focus:outline-none focus:ring-2 focus:ring-aqua-calm touch-target-min"
                            aria-label="Select end time for auto night mode"
                          >
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i}>
                                {i.toString().padStart(2, '0')}:00
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Current Status */}
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-500/20">
                        <span className="text-sm text-text-muted">Current Status</span>
                        <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                          isWithinSchedule 
                            ? 'bg-aqua-calm/20 text-aqua-calm border border-aqua-calm/30' 
                            : 'bg-neutral-500/20 text-text-muted border border-neutral-500/20'
                        }`}>
                          {isWithinSchedule ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Timer Presets - Enhanced for mobile */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neutral-500/20 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-neutral-400" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-medium text-text-primary font-montserrat">Timer Presets</h3>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {timerPresets.map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => onTimerPresetSelect(selectedPreset === preset ? null : preset)}
                    className={`touch-target-large p-4 rounded-xl transition-all duration-200 ${
                      selectedPreset === preset 
                        ? 'bg-aqua-calm/20 border-2 border-aqua-calm/40 text-aqua-calm shadow-lg transform scale-[1.02]' 
                        : 'bg-background-interactive hover:bg-neutral-700/50 text-text-primary border-2 border-transparent hover:border-neutral-500/30'
                    }`}
                    aria-pressed={selectedPreset === preset}
                    aria-describedby={`timer-preset-${preset}-description`}
                  >
                    <div className="flex items-center justify-center">
                      <span className="font-medium text-lg font-montserrat">{preset} minutes</span>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onTimerPresetSelect(null)}
                  className={`touch-target-large p-4 rounded-xl transition-all duration-200 ${
                    selectedPreset === null 
                      ? 'bg-aqua-calm/20 border-2 border-aqua-calm/40 text-aqua-calm shadow-lg transform scale-[1.02]' 
                      : 'bg-background-interactive hover:bg-neutral-700/50 text-text-primary border-2 border-transparent hover:border-neutral-500/30'
                  }`}
                  aria-pressed={selectedPreset === null}
                >
                  <div className="flex items-center justify-center">
                    <span className="font-medium text-lg font-montserrat">No preset (Continuous)</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full touch-target-large py-4 px-6 bg-aqua-calm hover:bg-aqua-calm/90 rounded-xl font-semibold text-white transition-all duration-200 font-montserrat text-lg shadow-lg mt-6"
              type="button"
              aria-label="Close settings panel"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsPanel;