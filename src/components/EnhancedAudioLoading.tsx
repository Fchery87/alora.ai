import React from 'react';
import { Download, Play, Pause, AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';
import { AudioError } from '../hooks/useEnhancedAudioPlayer';

interface EnhancedAudioLoadingProps {
  isLoading: boolean;
  isLoadingAudio: boolean;
  loadingProgress: number;
  loadingStage: 'idle' | 'downloading' | 'processing' | 'ready' | 'error' | 'retrying';
  audioError: AudioError | null;
  currentSound?: {
    name: string;
    category: string;
  } | null;
  connectionStatus: 'online' | 'offline';
  retryCount: number;
  maxRetries: number;
  onRetry?: () => void;
  onFallback?: () => void;
  className?: string;
}

const EnhancedAudioLoading: React.FC<EnhancedAudioLoadingProps> = ({
  isLoading,
  isLoadingAudio,
  loadingProgress,
  loadingStage,
  audioError,
  currentSound,
  connectionStatus,
  retryCount,
  maxRetries,
  onRetry,
  onFallback,
  className = ''
}) => {
  const getStageInfo = () => {
    switch (loadingStage) {
      case 'downloading':
        return {
          title: 'Downloading audio...',
          description: `Loading ${currentSound?.name || 'sound'} (${Math.round(loadingProgress)}%)`,
          icon: <Download className="w-5 h-5 text-primary-500" />,
          color: 'text-primary-500'
        };
      case 'processing':
        return {
          title: 'Processing audio...',
          description: 'Preparing sound for playback',
          icon: <LoadingSpinner size="sm" className="text-primary-500" />,
          color: 'text-primary-500'
        };
      case 'ready':
        return {
          title: 'Ready to play',
          description: `${currentSound?.name || 'Sound'} is loaded`,
          icon: <Play className="w-5 h-5 text-green-500" />,
          color: 'text-green-500'
        };
      case 'error':
        return {
          title: 'Loading failed',
          description: audioError?.message || 'An error occurred while loading the audio',
          icon: <AlertCircle className="w-5 h-5 text-status-danger" />,
          color: 'text-status-danger'
        };
      case 'retrying':
        return {
          title: 'Retrying...',
          description: `Attempting to reload (${retryCount}/${maxRetries})`,
          icon: <RefreshCw className="w-5 h-5 text-primary-500 animate-spin" />,
          color: 'text-primary-500'
        };
      default:
        return {
          title: '',
          description: '',
          icon: null,
          color: ''
        };
    }
  };

  const stageInfo = getStageInfo();

  if (!isLoading && !isLoadingAudio && loadingStage === 'idle') {
    return null;
  }

  const canRetry = retryCount < maxRetries && audioError?.type !== 'network' && connectionStatus === 'online';

  return (
    <div className={`bg-background-elevated rounded-xl p-4 border ${className}`}>
      {/* Connection Status */}
      <div className="flex items-center gap-2 mb-3">
        {connectionStatus === 'online' ? (
          <>
            <Wifi className="w-4 h-4 text-green-500" aria-hidden="true" />
            <span className="text-sm text-green-500 font-medium">Connected</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4 text-red-500" aria-hidden="true" />
            <span className="text-sm text-red-500 font-medium">Offline</span>
          </>
        )}
      </div>

      {/* Loading Progress Bar */}
      {(isLoading || isLoadingAudio) && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-neutral-200">
              {stageInfo.title}
            </span>
            <span className="text-xs text-text-secondary">
              {Math.round(loadingProgress)}%
            </span>
          </div>
          
          <div 
            className="w-full bg-background-interactive rounded-full h-2 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(loadingProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Audio loading progress"
          >
            <div
              className={`h-full transition-all duration-300 ease-out ${
                loadingStage === 'error' 
                  ? 'bg-status-danger' 
                  : loadingStage === 'retrying'
                  ? 'bg-primary-500 animate-pulse'
                  : 'bg-gradient-to-r from-primary-500 to-primary-400'
              }`}
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
          
          {stageInfo.description && (
            <p className="text-xs text-text-secondary mt-2">
              {stageInfo.description}
            </p>
          )}
        </div>
      )}

      {/* Status Information */}
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-background-interactive rounded-full flex items-center justify-center">
          {stageInfo.icon}
        </div>
        
        <div className="flex-1">
          <h4 className={`text-sm font-semibold ${stageInfo.color} mb-1`}>
            {stageInfo.title}
          </h4>
          
          {stageInfo.description && (
            <p className="text-xs text-text-secondary">
              {stageInfo.description}
            </p>
          )}

          {/* Sound Information */}
          {currentSound && (
            <div className="mt-2 text-xs text-text-secondary">
              <span className="font-medium">Sound:</span> {currentSound.name}
              <span className="mx-2">•</span>
              <span className="font-medium">Category:</span> {currentSound.category}
            </div>
          )}
        </div>
      </div>

      {/* Error State Actions */}
      {loadingStage === 'error' && audioError && (
        <div className="mt-4 pt-4 border-t border-background-interactive">
          <div className="space-y-3">
            {/* Retry Button */}
            {canRetry && onRetry && (
              <button
                onClick={onRetry}
                className="w-full py-2 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg font-medium text-white text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
                aria-label={`Retry loading ${currentSound?.name || 'sound'}`}
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Try Again ({retryCount}/{maxRetries})
              </button>
            )}

            {/* Fallback Button */}
            {onFallback && audioError.type === 'file-not-found' && (
              <button
                onClick={onFallback}
                className="w-full py-2 px-4 bg-background-interactive hover:bg-background-interactive/80 rounded-lg font-medium text-neutral-100 text-sm transition-colors flex items-center justify-center gap-2"
                aria-label="Try a different sound instead"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Try Different Sound
              </button>
            )}

            {/* Connection Issue Message */}
            {connectionStatus === 'offline' && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <WifiOff className="w-4 h-4 text-red-500" aria-hidden="true" />
                  <span className="text-sm font-medium text-red-500">
                    No Internet Connection
                  </span>
                </div>
                <p className="text-xs text-red-400">
                  Please check your internet connection to load new sounds.
                </p>
              </div>
            )}

            {/* Max Retries Reached */}
            {retryCount >= maxRetries && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  <span className="text-sm font-medium text-amber-500">
                    Maximum Retries Reached
                  </span>
                </div>
                <p className="text-xs text-amber-400">
                  We've tried {maxRetries} times. The audio might be temporarily unavailable.
                  Try again later or select a different sound.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading Animation */}
      {(isLoading || isLoadingAudio) && loadingStage !== 'error' && (
        <div className="mt-4 flex items-center justify-center">
          <LoadingSpinner size="md" className="text-primary-500" />
          <span className="ml-2 text-sm text-primary-500">
            {loadingStage === 'downloading' ? 'Downloading...' : 
             loadingStage === 'processing' ? 'Processing...' : 'Loading...'}
          </span>
        </div>
      )}

      {/* Screen Reader Support */}
      <div className="sr-only" role="status" aria-live="polite">
        {stageInfo.title && (
          <>
            {stageInfo.title}. 
            {stageInfo.description && ` ${stageInfo.description}.`}
            {currentSound && ` Currently loading ${currentSound.name}.`}
            {loadingStage === 'error' && audioError && (
              ` Audio loading failed: ${audioError.message}`
            )}
            {canRetry && onRetry && (
              ` You can try again. ${retryCount} of ${maxRetries} retry attempts made.`
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EnhancedAudioLoading;