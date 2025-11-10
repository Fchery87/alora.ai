import React, { useState, useEffect } from 'react';
import { WifiOff, Download, Play, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Sound } from '../types/audio';

interface OfflineModeBannerProps {
  isOffline: boolean;
  isCompact?: boolean;
  onClose?: () => void;
  cachedSounds?: Sound[];
  onDownloadSound?: (sound: Sound) => void;
  availableOfflineSounds?: string[];
}

const OfflineModeBanner: React.FC<OfflineModeBannerProps> = ({
  isOffline,
  isCompact = false,
  onClose,
  cachedSounds = [],
  onDownloadSound,
  availableOfflineSounds = []
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [downloadingSounds, setDownloadingSounds] = useState<Set<string>>(new Set());

  // Auto-expand on first load if offline
  useEffect(() => {
    if (isOffline && !isCompact) {
      setIsExpanded(true);
    }
  }, [isOffline, isCompact]);

  if (!isOffline && isCompact) {
    return null;
  }

  if (isOffline && isCompact) {
    return (
      <div 
        className="flex items-center gap-2 px-3 py-2 bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-400 text-sm font-medium"
        role="status"
        aria-label="You are offline - limited functionality"
      >
        <WifiOff className="w-4 h-4" aria-hidden="true" />
        <span>Offline Mode</span>
        {availableOfflineSounds.length > 0 && (
          <span className="text-xs">({availableOfflineSounds.length} sounds)</span>
        )}
        <button
          onClick={() => setIsExpanded(true)}
          className="ml-auto text-amber-300 hover:text-amber-100 transition-colors"
          aria-label="Show offline options"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  if (!isOffline) {
    return (
      <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 text-green-400">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Connection restored</span>
          <button
            onClick={onClose}
            className="ml-auto text-green-300 hover:text-green-100 transition-colors"
            aria-label="Close connection notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-green-300 mt-1">
          All features are now available.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-background-elevated border border-amber-500/30 rounded-xl p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
          <WifiOff className="w-5 h-5 text-amber-400" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-comfortaa font-semibold text-amber-400 mb-1">
            Offline Mode Active
          </h3>
          <p className="text-sm text-text-secondary">
            You're currently offline. Limited functionality is available.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-neutral-200 p-1 rounded-full hover:bg-background-interactive transition-colors"
            aria-label="Dismiss offline notification"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status Information */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-4">
        <h4 className="text-sm font-semibold text-amber-400 mb-2">What's Available Offline:</h4>
        <div className="space-y-2 text-sm text-amber-300">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{availableOfflineSounds.length} cached sounds</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>Playback controls</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>Volume adjustment</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="text-text-secondary">Sound library browsing limited</span>
          </div>
        </div>
      </div>

      {/* Cached Sounds */}
      {cachedSounds.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-neutral-200 mb-3">
            Available Sounds ({cachedSounds.length}):
          </h4>
          <div className="space-y-2">
            {cachedSounds.slice(0, isExpanded ? undefined : 3).map((sound) => (
              <div
                key={sound.id}
                className="flex items-center justify-between p-3 bg-background-interactive rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center">
                    <Play className="w-4 h-4 text-primary-500" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-neutral-200">
                    {sound.name}
                  </span>
                </div>
                <span className="text-xs text-green-400 font-medium">Available</span>
              </div>
            ))}
            
            {cachedSounds.length > 3 && !isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="w-full p-2 text-xs text-primary-400 hover:text-primary-300 transition-colors"
              >
                Show {cachedSounds.length - 3} more sounds
              </button>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3">
        {!isExpanded && (
          <button
            onClick={() => setIsExpanded(true)}
            className="w-full py-2 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg text-sm font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated"
          >
            View All Options
          </button>
        )}

        {isExpanded && (
          <>
            <div className="text-xs text-text-secondary mb-3">
              <strong>Note:</strong> New sounds will download when you reconnect to the internet.
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsExpanded(false)}
                className="flex-1 py-2 px-3 bg-background-interactive hover:bg-background-interactive/80 rounded-lg text-sm font-medium text-neutral-100 transition-colors"
              >
                Minimize
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2 px-3 bg-primary-500 hover:bg-primary-600 rounded-lg text-sm font-medium text-white transition-colors"
              >
                Refresh when online
              </button>
            </div>
          </>
        )}
      </div>

      {/* Help Text */}
      <div className="mt-4 pt-4 border-t border-background-interactive">
        <h5 className="text-xs font-semibold text-neutral-400 mb-2">Tips for offline use:</h5>
        <ul className="text-xs text-text-secondary space-y-1">
          <li>• Only cached sounds can be played offline</li>
          <li>• Timer settings work normally</li>
          <li>• Volume controls remain available</li>
          <li>• Reconnect to access the full sound library</li>
        </ul>
      </div>

      {/* Screen Reader Support */}
      <div className="sr-only" role="status" aria-live="polite">
        You are currently offline. {cachedSounds.length} cached sounds are available for playback. 
        New sounds will be available when you reconnect to the internet.
      </div>
    </div>
  );
};

export default OfflineModeBanner;