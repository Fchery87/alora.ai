import React from 'react';
import { Heart, AlertTriangle, Volume2, CheckCircle2 } from 'lucide-react';
import { ColicSootheState } from '../hooks/useColicSoothe';

interface ColicSootheModeProps {
  state: ColicSootheState;
  onToggle: () => void;
  isPlaying: boolean;
  getPhaseLabel: () => string;
  formatTimeRemaining: () => string;
}

const ColicSootheMode: React.FC<ColicSootheModeProps> = ({
  state,
  onToggle,
  isPlaying,
  getPhaseLabel,
  formatTimeRemaining,
}) => {
  // Get phase-specific styling
  const getPhaseColor = () => {
    switch (state.phase) {
      case 'getting-attention':
        return 'text-amber-500';
      case 'calming':
        return 'text-orange-400';
      case 'soothing':
        return 'text-emerald-400';
      case 'complete':
        return 'text-green-500';
      default:
        return 'text-semantic-danger';
    }
  };

  const getProgressColor = () => {
    switch (state.phase) {
      case 'getting-attention':
        return 'bg-gradient-to-r from-amber-500 to-orange-500';
      case 'calming':
        return 'bg-gradient-to-r from-orange-400 to-yellow-400';
      case 'soothing':
        return 'bg-gradient-to-r from-emerald-400 to-green-400';
      case 'complete':
        return 'bg-green-500';
      default:
        return 'bg-semantic-danger';
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Toggle Button */}
      <button
        onClick={onToggle}
        disabled={!isPlaying && !state.isActive}
        className={`w-full h-16 rounded-xl font-display font-bold text-lg flex items-center justify-center gap-3 transition-all duration-400 shadow-button focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-semantic-danger ${
          state.isActive
            ? 'bg-semantic-danger shadow-buttonActive scale-95'
            : isPlaying
            ? 'bg-gradient-to-r from-semantic-danger/80 to-semantic-danger border-2 border-neutral-50/20 hover:shadow-buttonActive'
            : 'bg-semantic-danger/50 cursor-not-allowed opacity-60'
        }`}
        aria-pressed={state.isActive}
        aria-label={state.isActive ? 'Stop Colic Soothe Mode' : 'Start Colic Soothe Mode'}
        aria-describedby="colic-mode-description"
      >
        <Heart 
          className={`w-6 h-6 ${state.isActive ? 'animate-pulse' : ''}`}
          aria-hidden="true"
        />
        <div className="text-left">
          <div className="text-white" aria-hidden="true">
            {state.isActive ? 'Colic Mode Active' : 'Colic Soothe Mode'}
          </div>
          <div className="text-xs text-white/70 font-medium" aria-hidden="true">
            {state.isActive ? 'Tap to stop' : 'Auto volume ramping'}
          </div>
        </div>
        {!state.isActive && isPlaying && (
          <AlertTriangle className="w-5 h-5 text-white/80" aria-hidden="true" />
        )}
      </button>

      {/* Active Mode Display */}
      {state.isActive && (
        <div 
          className="bg-card p-5 rounded-xl border border-semantic-danger/30 shadow-lg"
          role="region"
          aria-labelledby="colic-mode-status"
          aria-live="polite"
        >
          {/* Safety Warning */}
          <div className="mb-4 p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-amber-300 mb-1">Safety Notice</p>
              <p className="text-amber-200/90 text-xs leading-relaxed">
                Keep phone at least 2 meters (6 feet) away from baby during high volume phase
              </p>
            </div>
          </div>

          {/* Phase Indicator */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <h3 
                id="colic-mode-status" 
                className={`text-lg font-bold ${getPhaseColor()} transition-colors duration-500`}
              >
                🌙 {getPhaseLabel()}
              </h3>
              {state.phase === 'complete' && (
                <CheckCircle2 className="w-5 h-5 text-green-500 animate-pulse" aria-label="Complete" />
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span className="font-bold text-cloud-whisper">
                  {state.currentVolume}dB
                </span>
              </div>
              <div className="text-xs text-text-secondary">
                {formatTimeRemaining()} left
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div 
            className="w-full bg-bg-interactive rounded-full h-3 mb-3 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(state.progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Colic soothe mode progress"
          >
            <div 
              className={`${getProgressColor()} h-3 rounded-full transition-all duration-1000 ease-linear`}
              style={{ width: `${state.progress}%` }}
            />
          </div>

          {/* Phase Timeline */}
          <div className="flex justify-between text-xs">
            <div className={`flex-1 text-center ${state.phase === 'getting-attention' ? 'font-bold text-green-400' : 'text-text-secondary'}`}>
              <div className="mb-1">👂</div>
              <div>Getting Attention</div>
              <div className="text-[10px] mt-0.5">50dB • 45s</div>
            </div>
            <div className={`flex-1 text-center ${state.phase === 'calming' ? 'font-bold text-blue-400' : 'text-text-secondary'}`}>
              <div className="mb-1">💫</div>
              <div>Calming</div>
              <div className="text-[10px] mt-0.5">50→45dB • 2.5m</div>
            </div>
            <div className={`flex-1 text-center ${state.phase === 'soothing' ? 'font-bold text-emerald-400' : 'text-text-secondary'}`}>
              <div className="mb-1">😴</div>
              <div>Soothing</div>
              <div className="text-[10px] mt-0.5">45→40dB • 2.5m</div>
            </div>
          </div>

          {/* Phase Description */}
          <div className="mt-4 p-3 bg-background-elevated/50 rounded-lg">
            <p className="text-xs text-text-secondary leading-relaxed">
              {state.phase === 'getting-attention' && (
                <>
                  <span className="font-semibold text-green-400">Safe attention phase:</span> AAP-compliant 50dB white noise captures baby's attention safely.
                </>
              )}
              {state.phase === 'calming' && (
                <>
                  <span className="font-semibold text-blue-400">Calming phase:</span> Volume gradually decreases to 45dB. Baby relaxes as sound becomes softer.
                </>
              )}
              {state.phase === 'soothing' && (
                <>
                  <span className="font-semibold text-emerald-400">Soothing phase:</span> Final ramp to optimal 40dB level. Perfect for peaceful sleep.
                </>
              )}
              {state.phase === 'complete' && (
                <>
                  <span className="font-semibold text-green-400">Complete:</span> Now at optimal 40dB continuous level. Ideal for extended sleep support.
                </>
              )}
              {state.phase === 'calming' && (
                <>
                  <span className="font-semibold text-orange-400">Calming phase:</span> Volume is gradually decreasing. Baby begins to relax as the sound becomes softer.
                </>
              )}
              {state.phase === 'soothing' && (
                <>
                  <span className="font-semibold text-emerald-400">Soothing phase:</span> Final ramp to safe 50dB level. Baby should be calming or asleep.
                </>
              )}
              {state.phase === 'complete' && (
                <>
                  <span className="font-semibold text-green-400">Complete:</span> Now at safe 50dB continuous level. Perfect for ongoing sleep support.
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Information when inactive */}
      {!state.isActive && isPlaying && (
        <div 
          id="colic-mode-description"
          className="text-xs text-text-secondary leading-relaxed px-2"
        >
          <p className="mb-2">
            <span className="font-semibold text-cloud-whisper">Colic Soothe Mode</span> uses the proven "shush and soften" technique:
          </p>
          <ul className="space-y-1 ml-4 list-disc">
            <li>Starts at safe 50dB to get baby's attention (AAP compliant)</li>
            <li>Gradually reduces to optimal 40dB over 5-6 minutes</li>
            <li>Mimics parent's natural calming technique safely</li>
          </ul>
        </div>
      )}

      {/* Prompt to play a sound first */}
      {!state.isActive && !isPlaying && (
        <div className="text-xs text-text-secondary text-center px-2 py-3 bg-background-interactive/50 rounded-lg">
          <p className="flex items-center justify-center gap-2">
            <img
              src="/icons/play-button.png"
              alt="Play"
              className="w-5 h-5 object-contain inline-block"
            />
            Play a white noise sound first to use Colic Soothe Mode
          </p>
        </div>
      )}

      {/* Hidden announcements for screen readers */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {state.isActive && `Colic mode: ${getPhaseLabel()} phase, ${state.currentVolume} decibels, ${formatTimeRemaining()} remaining`}
      </div>
    </div>
  );
};

export default ColicSootheMode;
