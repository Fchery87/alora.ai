import React from 'react';
import { Sound } from '../types/audio';
import { LoadingSpinner, ErrorState } from './SkeletonLoader';
import { AlertTriangle, RefreshCw, Wifi, WifiOff, FileAudio, X, Send } from 'lucide-react';

interface ActiveSoundDisplayProps {
  currentSound: Sound | null;
  isPlaying: boolean;
  isLoading?: boolean;
  isLoadingAudio?: boolean;
  audioLoadingSound?: Sound | null;
  error?: string | null;
  loadingProgress?: number;
  loadingStage?: 'idle' | 'downloading' | 'processing' | 'ready' | 'error' | 'retrying';
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
}

const ActiveSoundDisplay: React.FC<ActiveSoundDisplayProps> = ({ 
  currentSound, 
  isPlaying, 
  isLoading = false,
  isLoadingAudio = false,
  audioLoadingSound = null,
  error = null,
  loadingProgress = 0,
  loadingStage = 'idle',
  retryCount = 0,
  maxRetries = 5,
  onRetry
}) => {
  const [showDetails, setShowDetails] = React.useState(false);
  const [showReportForm, setShowReportForm] = React.useState(false);
  const [reportDetails, setReportDetails] = React.useState('');

  // Enhanced error detection and classification
  const getErrorType = (): 'network' | 'format' | 'file-not-found' | 'permission' | 'unknown' => {
    if (!error) return 'unknown';
    
    const errorMessage = error.toLowerCase();
    
    if (errorMessage.includes('network') || errorMessage.includes('connection') || errorMessage.includes('offline')) {
      return 'network';
    }
    if (errorMessage.includes('format') || errorMessage.includes('decode') || errorMessage.includes('not supported')) {
      return 'format';
    }
    if (errorMessage.includes('not found') || errorMessage.includes('404') || errorMessage.includes('file')) {
      return 'file-not-found';
    }
    if (errorMessage.includes('permission') || errorMessage.includes('blocked') || errorMessage.includes('allowed')) {
      return 'permission';
    }
    
    return 'unknown';
  };

  const getErrorIcon = () => {
    const errorType = getErrorType();
    const iconClass = "w-6 h-6 text-status-danger";
    
    switch (errorType) {
      case 'network':
        return <WifiOff className={iconClass} aria-hidden="true" />;
      case 'file-not-found':
        return <FileAudio className={iconClass} aria-hidden="true" />;
      default:
        return <AlertTriangle className={iconClass} aria-hidden="true" />;
    }
  };

  const getErrorTitle = () => {
    const errorType = getErrorType();
    
    switch (errorType) {
      case 'network':
        return 'Connection Problem';
      case 'file-not-found':
        return 'Audio File Not Found';
      case 'format':
        return 'Unsupported Audio Format';
      case 'permission':
        return 'Permission Required';
      default:
        return 'Something went wrong';
    }
  };

  const getUserFriendlyMessage = () => {
    const errorType = getErrorType();
    
    switch (errorType) {
      case 'network':
        return 'Having trouble connecting to our servers. Please check your internet connection.';
      case 'file-not-found':
        return 'The audio file for this sound is temporarily unavailable. We\'re working to fix this.';
      case 'format':
        return 'Your browser doesn\'t support this audio format. Try using a different browser.';
      case 'permission':
        return 'Please allow audio permissions in your browser settings to play sounds.';
      default:
        return 'We encountered an unexpected error. This has been logged and we\'ll work on fixing it.';
    }
  };

  const getSolutions = () => {
    const errorType = getErrorType();
    const solutions: string[] = [];
    
    switch (errorType) {
      case 'network':
        solutions.push('Check your internet connection');
        solutions.push('Try refreshing the page');
        solutions.push('Disable any VPN or ad blockers');
        break;
      case 'file-not-found':
        solutions.push('Try selecting a different sound');
        solutions.push('Refresh the page');
        solutions.push('Check back in a few minutes');
        break;
      case 'format':
        solutions.push('Try using Chrome, Firefox, or Safari');
        solutions.push('Update your browser to the latest version');
        solutions.push('Try a different audio format');
        break;
      case 'permission':
        solutions.push('Allow audio permissions in your browser');
        solutions.push('Check if any browser extensions are blocking audio');
        solutions.push('Try using an incognito window');
        break;
      default:
        solutions.push('Try refreshing the page');
        solutions.push('Check your internet connection');
        solutions.push('Try selecting a different sound');
    }
    
    return solutions;
  };

  const handleSubmitReport = () => {
    const reportData = {
      error: error,
      sound: currentSound?.name || 'Unknown',
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      retryCount: retryCount,
      loadingStage: loadingStage,
      userDetails: reportDetails
    };
    
    console.log('Error report:', reportData);
    // In a real app, this would send to a server
    setShowReportForm(false);
    setReportDetails('');
  };

  const canRetry = retryCount < maxRetries && onRetry;

  // Show loading state
  if (isLoading || isLoadingAudio) {
    return (
      <section
        className="bg-card p-8 glow"
        aria-labelledby="loading-heading"
        role="status"
        aria-live="polite"
      >
        <h2 id="loading-heading" className="text-lg font-comfortaa font-semibold text-neutral-50 mb-4">
          {isLoadingAudio ? 'Loading Audio' : 'Loading...'}
        </h2>
        
        <div className="flex items-center justify-center mb-4">
          <LoadingSpinner size="lg" />
        </div>
        
        {isLoadingAudio && currentSound && (
          <div className="text-center">
            <p className="text-neutral-100 mb-2">
              Loading {currentSound.name}...
            </p>
            
            {/* Progress bar */}
            {loadingProgress > 0 && (
              <div className="w-full bg-bg-interactive rounded-full h-2 mb-2">
                <div 
                  className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                  role="progressbar"
                  aria-valuenow={loadingProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Loading progress: ${loadingProgress}%`}
                />
              </div>
            )}
            
            {/* Loading stage indicator */}
            <p className="text-xs text-text-secondary">
              {loadingStage === 'downloading' && 'Downloading audio file...'}
              {loadingStage === 'processing' && 'Processing audio...'}
              {loadingStage === 'ready' && 'Audio ready!'}
              {loadingStage === 'retrying' && `Retrying... (Attempt ${retryCount + 1}/${maxRetries})`}
              {loadingStage === 'error' && 'Loading failed'}
            </p>
          </div>
        )}
      </section>
    );
  }

  // Show error state
  if (error) {
    return (
      <section
        className="bg-card p-8 glow border border-status-danger/30"
        aria-labelledby="error-heading"
        role="alert"
        aria-live="assertive"
      >
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="flex-shrink-0 w-12 h-12 bg-status-danger/20 rounded-full flex items-center justify-center">
            {getErrorIcon()}
          </div>
          <div className="flex-1">
            <h2 id="error-heading" className="text-lg font-comfortaa font-semibold text-neutral-50 mb-1">
              {getErrorTitle()}
            </h2>
            {currentSound && (
              <p className="text-sm text-text-secondary">
                Sound: {currentSound.name}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowDetails(false)}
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
        {loadingStage === 'retrying' && (
          <div className="mb-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <LoadingSpinner size="sm" className="text-primary-500" />
              <span className="text-sm font-medium text-primary-500">
                Retrying... 
              </span>
            </div>
            <div className="text-xs text-text-secondary">
              Attempt {retryCount + 1} of {maxRetries}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 mb-4">
          {canRetry && loadingStage !== 'retrying' && (
            <button
              onClick={onRetry}
              className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
              aria-label="Try to load the audio again"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Try Again
            </button>
          )}
        </div>

        {/* Solutions */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-neutral-200 mb-2">What you can try:</h3>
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
                  <strong>Type:</strong> {getErrorType()}<br />
                  <strong>Sound:</strong> {currentSound?.name || 'Unknown'}<br />
                  <strong>Retries:</strong> {retryCount}/{maxRetries}<br />
                  <strong>Stage:</strong> {loadingStage}<br />
                  <strong>Message:</strong> {error}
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
          {canRetry && " You can try again."}
        </div>
      </section>
    );
  }

  // Show active sound display
  if (currentSound) {
    return (
      <section
        className="bg-card p-8 glow"
        aria-labelledby="active-sound-heading"
        role="status"
        aria-live="polite"
      >
        <h2 id="active-sound-heading" className="text-lg font-comfortaa font-semibold text-neutral-50 mb-4">
          Now Playing
        </h2>
        
        <div className="flex items-center gap-4">
          {/* Sound Icon */}
          <div className="w-16 h-16 flex items-center justify-center">
            {currentSound.icon.startsWith('/') ? (
              <img 
                src={currentSound.icon} 
                alt={currentSound.name} 
                className="w-full h-full object-contain filter drop-shadow-lg"
                loading="lazy"
              />
            ) : (
              <span className="text-4xl">{currentSound.icon}</span>
            )}
          </div>
          
          {/* Sound Info */}
          <div className="flex-1">
            <h3 className="text-xl font-montserrat-light font-medium text-neutral-50 mb-1">
              {currentSound.name}
            </h3>
            <p className="text-sm text-text-secondary">
              {currentSound.description}
            </p>
          </div>
          
          {/* Playing Indicator */}
          {isPlaying && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-primary-500">Playing</span>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Default state - no sound selected
  return (
    <section
      className="bg-card p-8 glow"
      aria-labelledby="no-sound-heading"
      role="status"
    >
      <h2 id="no-sound-heading" className="text-lg font-comfortaa font-semibold text-neutral-50 mb-4">
        Select a Sound
      </h2>
      
      <p className="text-neutral-100 text-center">
        Choose a sound from the library below to start playing soothing audio for your baby.
      </p>
    </section>
  );
};


export default ActiveSoundDisplay;
