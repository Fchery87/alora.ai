import React, { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Volume2, Wifi, WifiOff } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';

interface AudioLoadingStateProps {
  soundName?: string;
  isLoading?: boolean;
  error?: string | null;
  progress?: number;
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
  onCancel?: () => void;
  className?: string;
}

export const AudioLoadingState: React.FC<AudioLoadingStateProps> = ({
  soundName = 'Audio',
  isLoading = false,
  error = null,
  progress = 0,
  retryCount = 0,
  maxRetries = 3,
  onRetry,
  onCancel,
  className = ''
}) => {
  const [dots, setDots] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Animated dots for loading text
  useEffect(() => {
    if (!isLoading) return;
    
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    
    return () => clearInterval(interval);
  }, [isLoading]);

  // Check connection status
  useEffect(() => {
    const checkConnection = () => {
      setConnectionStatus(navigator.onLine ? 'online' : 'offline');
    };

    checkConnection();
    window.addEventListener('online', checkConnection);
    window.addEventListener('offline', checkConnection);

    return () => {
      window.removeEventListener('online', checkConnection);
      window.removeEventListener('offline', checkConnection);
    };
  }, []);

  // Show loading state
  if (isLoading) {
    return (
      <div className={`bg-background-elevated rounded-xl p-6 text-center ${className}`}>
        {/* Connection Status Indicator */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {connectionStatus === 'offline' ? (
            <>
              <WifiOff className="w-4 h-4 text-status-danger" aria-hidden="true" />
              <span className="text-xs text-status-danger font-medium">No Internet</span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4 text-primary-500" aria-hidden="true" />
              <span className="text-xs text-primary-500 font-medium">Online</span>
            </>
          )}
        </div>

        {/* Main Loading Indicator */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="relative">
            <LoadingSpinner size="lg" className="text-primary-500" />
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-full border-2 border-primary-500/30 animate-ping" />
          </div>
          <Volume2 className="w-8 h-8 text-primary-500 animate-pulse-gentle" />
        </div>

        {/* Loading Text */}
        <h3 className="text-lg font-display font-semibold text-neutral-50 mb-2">
          Loading {soundName}{dots}
        </h3>
        
        <p className="text-sm text-neutral-400 mb-4">
          {connectionStatus === 'offline' 
            ? 'Please check your internet connection'
            : 'Preparing your audio experience...'
          }
        </p>

        {/* Progress Bar */}
        {progress > 0 && (
          <div className="w-full bg-background-interactive rounded-full h-2 overflow-hidden mb-4">
            <div 
              className="bg-gradient-to-r from-primary-500 to-primary-400 h-full rounded-full transition-all duration-500 relative"
              style={{ width: `${Math.min(progress, 100)}%` }}
            >
              {/* Animated sheen */}
              <div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{
                  animation: 'shimmer 2s infinite'
                }}
              />
            </div>
          </div>
        )}

        {/* Loading Steps */}
        <div className="text-xs text-neutral-500 space-y-1">
          <div className={`flex items-center gap-2 ${progress > 0 ? 'text-primary-500' : ''}`}>
            <div className={`w-2 h-2 rounded-full ${progress > 0 ? 'bg-primary-500' : 'bg-background-interactive'}`} />
            <span>Downloading audio file</span>
          </div>
          <div className={`flex items-center gap-2 ${progress >= 50 ? 'text-primary-500' : ''}`}>
            <div className={`w-2 h-2 rounded-full ${progress >= 50 ? 'bg-primary-500' : 'bg-background-interactive'}`} />
            <span>Processing audio data</span>
          </div>
          <div className={`flex items-center gap-2 ${progress >= 100 ? 'text-primary-500' : ''}`}>
            <div className={`w-2 h-2 rounded-full ${progress >= 100 ? 'bg-primary-500' : 'bg-background-interactive'}`} />
            <span>Ready to play</span>
          </div>
        </div>

        {/* Cancel Button */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="mt-4 py-2 px-4 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
            aria-label="Cancel audio loading"
          >
            Cancel
          </button>
        )}
      </div>
    );
  }

  // Show error state
  if (error) {
    const isMaxRetries = retryCount >= maxRetries;
    const isNetworkError = error.toLowerCase().includes('network') || 
                          error.toLowerCase().includes('connection') ||
                          error.toLowerCase().includes('internet');
    const isTimeoutError = error.toLowerCase().includes('timeout');

    return (
      <div className={`bg-background-elevated rounded-xl p-6 text-center ${className}`}>
        {/* Error Icon */}
        <div className="w-16 h-16 mx-auto mb-4 bg-status-danger/20 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-status-danger" />
        </div>

        {/* Error Title */}
        <h3 className="text-lg font-display font-semibold text-neutral-100 mb-2">
          {isMaxRetries ? 'Unable to Load Audio' : 'Loading Failed'}
        </h3>

        {/* Error Message */}
        <p className="text-sm text-neutral-400 mb-4 leading-relaxed">
          {error}
        </p>

        {/* Network Status */}
        {isNetworkError && connectionStatus === 'offline' && (
          <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-status-danger/10 rounded-lg border border-status-danger/20">
            <WifiOff className="w-4 h-4 text-status-danger" />
            <span className="text-xs text-status-danger font-medium">
              No internet connection detected
            </span>
          </div>
        )}

        {/* Retry Information */}
        {!isMaxRetries && (
          <div className="text-xs text-neutral-500 mb-4">
            Retry attempt {retryCount + 1} of {maxRetries}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {!isMaxRetries && onRetry && (
            <button
              onClick={onRetry}
              className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated"
              aria-label={`Retry loading ${soundName} audio`}
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}

          {isMaxRetries && (
            <div className="space-y-2">
              <div className="p-3 bg-status-warning/10 rounded-lg border border-status-warning/20">
                <p className="text-xs text-status-warning font-medium">
                  Maximum retry attempts reached
                </p>
              </div>
              
              {connectionStatus === 'offline' && (
                <button
                  onClick={() => window.location.reload()}
                  className="w-full py-3 px-4 bg-background-interactive hover:bg-background-interactive/80 rounded-lg font-medium text-neutral-100 transition-colors"
                >
                  Check Connection & Reload
                </button>
              )}
            </div>
          )}

          {/* Help Text */}
          <div className="text-xs text-neutral-500 space-y-1">
            {isNetworkError && connectionStatus === 'online' && (
              <p>• Check if other websites are loading properly</p>
            )}
            {isTimeoutError && (
              <p>• Try selecting a different audio file</p>
            )}
            <p>• Make sure you have a stable internet connection</p>
            {maxRetries > 1 && (
              <p>• The app will retry automatically</p>
            )}
          </div>
        </div>

        {/* Hidden status for screen readers */}
        <div className="sr-only" role="status" aria-live="polite">
          Audio loading failed: {error}. {isMaxRetries ? 'Maximum retries reached.' : 'Please try again.'}
        </div>
      </div>
    );
  }

  // Return null if no loading or error state
  return null;
};

// Compact version for smaller spaces
export const CompactAudioLoadingState: React.FC<Omit<AudioLoadingStateProps, 'className'>> = (props) => {
  return (
    <AudioLoadingState 
      {...props}
      className="p-4"
    />
  );
};

// Inline version for use within other components
export const InlineAudioLoadingState: React.FC<Omit<AudioLoadingStateProps, 'className'> & { 
  showProgress?: boolean;
}> = ({ 
  soundName, 
  isLoading, 
  error, 
  progress, 
  retryCount, 
  maxRetries = 3, 
  onRetry, 
  onCancel,
  showProgress = true 
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <LoadingSpinner size="sm" className="text-primary-500" />
        <span className="text-neutral-400">Loading {soundName}...</span>
        {showProgress && progress !== undefined && (
          <span className="text-xs text-neutral-500">({Math.round(progress)}%)</span>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 text-status-danger" />
        <span className="text-status-danger">{error}</span>
        {retryCount! < maxRetries && onRetry && (
          <button
            onClick={onRetry}
            className="text-xs text-primary-500 hover:text-primary-400 underline"
            aria-label="Retry loading audio"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  return null;
};