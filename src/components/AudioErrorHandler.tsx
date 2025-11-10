import React, { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw, Download, Wifi, WifiOff, FileAudio, X, Send } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';

export interface AudioErrorInfo {
  type: 'network' | 'format' | 'file-not-found' | 'permission' | 'unknown';
  message: string;
  technical: string;
  soundName?: string;
  retryCount: number;
  maxRetries: number;
}

interface AudioErrorHandlerProps {
  error: AudioErrorInfo;
  onRetry: () => void;
  onFallback: () => void;
  onReport: (details: string) => void;
  onDismiss: () => void;
  isRetrying?: boolean;
  fallbackOptions?: Array<{ name: string; type: string; available: boolean }>;
  connectionStatus: 'online' | 'offline';
}

const AudioErrorHandler: React.FC<AudioErrorHandlerProps> = ({
  error,
  onRetry,
  onFallback,
  onReport,
  onDismiss,
  isRetrying = false,
  fallbackOptions = [],
  connectionStatus
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportDetails, setReportDetails] = useState('');
  const [retryCountdown, setRetryCountdown] = useState(0);

  useEffect(() => {
    let countdown: NodeJS.Timeout;
    
    if (isRetrying) {
      const delays = [1000, 2000, 4000, 8000]; // Exponential backoff
      const delay = delays[error.retryCount] || 8000;
      setRetryCountdown(delay / 1000);
      
      countdown = setInterval(() => {
        setRetryCountdown(prev => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdown) clearInterval(countdown);
    };
  }, [isRetrying, error.retryCount]);

  const getErrorIcon = () => {
    const iconClass = "w-6 h-6 text-status-danger";
    
    switch (error.type) {
      case 'network':
        return connectionStatus === 'offline' 
          ? <WifiOff className={iconClass} aria-hidden="true" />
          : <Wifi className={iconClass} aria-hidden="true" />;
      case 'file-not-found':
        return <FileAudio className={iconClass} aria-hidden="true" />;
      default:
        return <AlertTriangle className={iconClass} aria-hidden="true" />;
    }
  };

  const getErrorTitle = () => {
    switch (error.type) {
      case 'network':
        return connectionStatus === 'offline' ? 'No Internet Connection' : 'Network Error';
      case 'file-not-found':
        return 'Audio File Not Found';
      case 'format':
        return 'Unsupported Audio Format';
      case 'permission':
        return 'Permission Required';
      default:
        return 'Audio Loading Failed';
    }
  };

  const getUserFriendlyMessage = () => {
    switch (error.type) {
      case 'network':
        return connectionStatus === 'offline' 
          ? 'You\'re not connected to the internet. Please check your connection and try again.'
          : 'Having trouble connecting to our servers. Please check your internet connection.';
      case 'file-not-found':
        return 'The audio file for this sound is temporarily unavailable. We\'re working to fix this.';
      case 'format':
        return 'Your browser doesn\'t support this audio format. Try using a different browser.';
      case 'permission':
        return 'Please allow audio permissions in your browser settings to play sounds.';
      default:
        return 'We encountered an unexpected error while loading the audio. Please try again.';
    }
  };

  const getSolutions = () => {
    const solutions: string[] = [];
    
    if (error.type === 'network') {
      if (connectionStatus === 'offline') {
        solutions.push('Check your internet connection');
        solutions.push('Try moving closer to your WiFi router');
        solutions.push('Disable any VPN or ad blockers');
      } else {
        solutions.push('Check your internet connection');
        solutions.push('Refresh the page');
        solutions.push('Try a different sound');
      }
    } else if (error.type === 'file-not-found') {
      solutions.push('Try selecting a different sound');
      solutions.push('Refresh the page');
      solutions.push('Check back in a few minutes');
    } else if (error.type === 'format') {
      solutions.push('Try using Chrome, Firefox, or Safari');
      solutions.push('Update your browser to the latest version');
      solutions.push('Try a different audio format');
    } else {
      solutions.push('Try refreshing the page');
      solutions.push('Check your internet connection');
      solutions.push('Try selecting a different sound');
    }
    
    return solutions;
  };

  const handleSubmitReport = () => {
    const reportData = {
      error: error.technical,
      sound: error.soundName || 'Unknown',
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      connection: connectionStatus,
      retryCount: error.retryCount,
      userDetails: reportDetails
    };
    
    onReport(JSON.stringify(reportData, null, 2));
    setShowReportForm(false);
    setReportDetails('');
  };

  const shouldShowFallback = fallbackOptions.length > 0 && error.type === 'file-not-found';

  return (
    <div 
      className="bg-background-elevated border border-status-danger/30 rounded-xl p-6 max-w-md mx-auto"
      role="alert"
      aria-live="assertive"
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="flex-shrink-0 w-12 h-12 bg-status-danger/20 rounded-full flex items-center justify-center">
          {getErrorIcon()}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-comfortaa font-semibold text-neutral-50 mb-1">
            {getErrorTitle()}
          </h3>
          {error.soundName && (
            <p className="text-sm text-text-secondary">
              Sound: {error.soundName}
            </p>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="text-text-secondary hover:text-neutral-200 p-1 rounded-full hover:bg-background-interactive transition-colors"
          aria-label="Dismiss error message"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Error Message */}
      <p className="text-neutral-100 mb-4 leading-relaxed">
        {getUserFriendlyMessage()}
      </p>

      {/* Retry Progress */}
      {isRetrying && (
        <div className="mb-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <LoadingSpinner size="sm" className="text-primary-500" />
            <span className="text-sm font-medium text-primary-500">
              Retrying... 
              {retryCountdown > 0 && `(${retryCountdown}s)`}
            </span>
          </div>
          <div className="text-xs text-text-secondary">
            Attempt {error.retryCount + 1} of {error.maxRetries}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3 mb-4">
        {!isRetrying && error.retryCount < error.maxRetries && (
          <button
            onClick={onRetry}
            disabled={connectionStatus === 'offline'}
            className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 disabled:bg-background-interactive disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
            aria-label="Try to load the audio again"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try Again
          </button>
        )}

        {shouldShowFallback && (
          <button
            onClick={onFallback}
            className="w-full py-3 px-4 bg-background-interactive hover:bg-background-interactive/80 rounded-lg font-medium text-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated"
            aria-label="Try a different sound instead"
          >
            Try Different Sound
          </button>
        )}
      </div>

      {/* Solutions */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-neutral-200 mb-2">What you can try:</h4>
        <ul className="text-xs text-neutral-400 space-y-1">
          {getSolutions().map((solution, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="text-primary-500 mt-0.5">•</span>
              <span>{solution}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {!showReportForm ? (
          <>
            <button
              onClick={() => setShowReportForm(true)}
              className="flex-1 py-2 px-3 text-xs bg-background-interactive hover:bg-background-interactive/80 rounded-lg text-text-secondary hover:text-neutral-100 transition-colors flex items-center justify-center gap-1"
              aria-label="Report this issue"
            >
              <Send className="w-3 h-3" />
              Report Issue
            </button>
            
            <details className="flex-1">
              <summary className="cursor-pointer py-2 px-3 text-xs text-text-secondary hover:text-neutral-100 transition-colors text-center">
                Error Details
              </summary>
              <div className="mt-2 p-3 bg-background-interactive rounded text-xs font-mono text-neutral-300 overflow-auto max-h-32">
                <strong>Type:</strong> {error.type}<br />
                <strong>Sound:</strong> {error.soundName || 'Unknown'}<br />
                <strong>Retries:</strong> {error.retryCount}/{error.maxRetries}<br />
                <strong>Connection:</strong> {connectionStatus}<br />
                <strong>Message:</strong> {error.message}
              </div>
            </details>
          </>
        ) : (
          <div className="w-full space-y-3">
            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Tell us more about the issue (optional)..."
              className="w-full p-3 bg-background-interactive rounded-lg text-sm text-neutral-100 placeholder-text-secondary border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
            <div className="flex gap-2">
              <button
                onClick={handleSubmitReport}
                className="flex-1 py-2 px-3 bg-status-danger hover:bg-status-danger/80 rounded-lg text-sm font-medium text-white transition-colors"
              >
                Submit Report
              </button>
              <button
                onClick={() => setShowReportForm(false)}
                className="flex-1 py-2 px-3 bg-background-interactive hover:bg-background-interactive/80 rounded-lg text-sm font-medium text-neutral-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Screen Reader Only Status */}
      <div className="sr-only" role="status" aria-live="polite">
        {getErrorTitle()}: {getUserFriendlyMessage()}
        {error.retryCount < error.maxRetries && !isRetrying && 
          " You can try again or try a different sound."}
        {shouldShowFallback && " A fallback sound is available."}
      </div>
    </div>
  );
};

export default AudioErrorHandler;