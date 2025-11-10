import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Wifi, WifiOff, Send } from 'lucide-react';
import { LoadingSpinner } from './SkeletonLoader';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onRetry?: () => void;
  onGoHome?: () => void;
  onReportError?: () => void;
  showHomeButton?: boolean;
  enableAutoRetry?: boolean;
  retryDelay?: number;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  isRetrying: boolean;
  retryCount: number;
  connectionStatus: 'online' | 'offline';
  autoRetryTimer?: NodeJS.Timeout;
}

const serializeError = (error: any): string => {
  if (error instanceof Error) {
    return `${error.message}\n${error.stack || ''}`;
  }
  return JSON.stringify(error, null, 2);
};

export class ErrorBoundary extends Component<Props, State> {
  private readonly maxRetries = 3;
  
  public state: State = {
    hasError: false,
    isRetrying: false,
    retryCount: 0,
    connectionStatus: navigator.onLine ? 'online' : 'offline'
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });

    // Log error to monitoring service in production
    if (process.env.NODE_ENV === 'production') {
      // Example: logErrorToService(error, errorInfo);
    }

    // Auto-retry if enabled and under max retries
    if (this.props.enableAutoRetry && this.state.retryCount < this.maxRetries) {
      this.scheduleAutoRetry();
    }
  }

  public componentDidMount() {
    // Monitor connection status
    const handleOnline = () => this.setState({ connectionStatus: 'online' });
    const handleOffline = () => this.setState({ connectionStatus: 'offline' });
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    this.setState({ 
      connectionStatus: navigator.onLine ? 'online' : 'offline' 
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }

  public componentWillUnmount() {
    // Clear auto-retry timer
    if (this.state.autoRetryTimer) {
      clearTimeout(this.state.autoRetryTimer);
    }
  }

  private scheduleAutoRetry = () => {
    const delay = this.props.retryDelay || 3000;
    
    const timer = setTimeout(() => {
      if (this.state.retryCount < this.maxRetries && this.state.connectionStatus === 'online') {
        this.handleRetry();
      }
    }, delay);

    this.setState({ autoRetryTimer: timer });
  };

  private handleRetry = async () => {
    if (this.state.isRetrying) return;
    
    this.setState({ 
      isRetrying: true,
      retryCount: this.state.retryCount + 1
    });

    try {
      // Wait a moment for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Clear error state
      this.setState({ 
        hasError: false, 
        error: undefined, 
        errorInfo: undefined,
        isRetrying: false
      });

      // Call custom retry handler if provided
      if (this.props.onRetry) {
        this.props.onRetry();
      }
    } catch (error) {
      this.setState({ isRetrying: false });
      console.error('Retry failed:', error);
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    if (this.props.onGoHome) {
      this.props.onGoHome();
    } else {
      // Default home action - could navigate to root route
      window.location.href = '/';
    }
  };

  private getErrorType = (): 'network' | 'audio' | 'general' => {
    const message = this.state.error?.message?.toLowerCase() || '';
    
    if (message.includes('audio') || message.includes('sound')) {
      return 'audio';
    }
    if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
      return 'network';
    }
    return 'general';
  };

  private getErrorTitle = (): string => {
    const errorType = this.getErrorType();
    
    switch (errorType) {
      case 'network':
        return 'Connection Problem';
      case 'audio':
        return 'Audio Loading Failed';
      default:
        return 'Something went wrong';
    }
  };

  private getErrorMessage = (): string => {
    const errorType = this.getErrorType();
    const isOffline = this.state.connectionStatus === 'offline';
    
    switch (errorType) {
      case 'network':
        return isOffline 
          ? 'You appear to be offline. Please check your internet connection and try again.'
          : 'Having trouble connecting to our servers. Please check your internet connection.';
      case 'audio':
        return 'Unable to load the audio file. This could be due to a network issue or the audio file being temporarily unavailable.';
      default:
        return 'We encountered an unexpected error. This has been logged and we\'ll work on fixing it.';
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const errorType = this.getErrorType();
      const isRetrying = this.state.isRetrying;
      const canRetry = this.state.retryCount < this.maxRetries;
      const isOffline = this.state.connectionStatus === 'offline';

      return (
        <div 
          className="min-h-screen bg-gradient-to-br from-navy-twilight to-deep-horizon text-cloud-whisper flex items-center justify-center p-4"
          role="alert"
          aria-live="assertive"
        >
          <div className="bg-background-elevated rounded-xl p-6 max-w-lg w-full text-center">
            {/* Connection Status */}
            {errorType === 'network' && (
              <div className="flex items-center justify-center gap-2 mb-4">
                {isOffline ? (
                  <>
                    <WifiOff className="w-4 h-4 text-status-danger" />
                    <span className="text-sm text-status-danger font-medium">Offline</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4 text-primary-500" />
                    <span className="text-sm text-primary-500 font-medium">Online</span>
                  </>
                )}
              </div>
            )}

            {/* Error Icon */}
            <div className="w-16 h-16 mx-auto mb-4 bg-status-danger/20 rounded-full flex items-center justify-center">
              {isRetrying ? (
                <LoadingSpinner size="lg" className="text-primary-500" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-status-danger" aria-hidden="true" />
              )}
            </div>
            
            {/* Error Title */}
            <h1 className="text-xl font-display font-bold text-neutral-50 mb-4">
              {isRetrying ? 'Retrying...' : this.getErrorTitle()}
            </h1>
            
            {/* Error Message */}
            <p className="text-neutral-100 mb-6 leading-relaxed">
              {isRetrying 
                ? 'Attempting to recover from the error...'
                : this.getErrorMessage()
              }
            </p>

            {/* Retry Progress */}
            {!isRetrying && this.state.retryCount > 0 && (
              <div className="text-xs text-neutral-400 mb-4">
                Retry attempt {this.state.retryCount} of {this.maxRetries}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {!isRetrying && canRetry && (
                <button
                  onClick={this.handleRetry}
                  disabled={isOffline}
                  className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 disabled:bg-background-interactive disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
                  aria-label="Try to fix the error and continue"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Try Again
                </button>
              )}
              
              {isRetrying && (
                <button
                  disabled
                  className="w-full py-3 px-4 bg-background-interactive rounded-lg font-medium text-neutral-400 flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <LoadingSpinner size="sm" className="text-neutral-400" />
                  Retrying...
                </button>
              )}
              
              <button
                onClick={this.handleReload}
                className="w-full py-3 px-4 bg-background-interactive hover:bg-background-interactive/80 rounded-lg font-medium text-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated"
                aria-label="Reload the entire application"
              >
                Reload Page
              </button>

              {this.props.showHomeButton && (
                <button
                  onClick={this.handleGoHome}
                  className="w-full py-3 px-4 bg-background-interactive hover:bg-background-interactive/80 rounded-lg font-medium text-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
                  aria-label="Go to home page"
                >
                  <Home className="w-4 h-4" />
                  Go Home
                </button>
              )}

              {this.props.onReportError && (
                <button
                  onClick={this.props.onReportError}
                  className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 rounded-lg font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-background-elevated flex items-center justify-center gap-2"
                  aria-label="Report this error to help us improve"
                >
                  <Send className="w-4 h-4" />
                  Report Issue
                </button>
              )}
            </div>

            {/* Auto-retry indicator */}
            {this.props.enableAutoRetry && canRetry && !isRetrying && (
              <p className="text-xs text-neutral-500 mt-4">
                Will automatically retry in {Math.round((this.props.retryDelay || 3000) / 1000)} seconds...
              </p>
            )}

            {/* Help Text */}
            <div className="mt-6 text-left">
              <h3 className="text-sm font-semibold text-neutral-200 mb-2">What you can try:</h3>
              <ul className="text-xs text-neutral-400 space-y-1">
                {errorType === 'network' && (
                  <>
                    <li>• Check your internet connection</li>
                    <li>• Try refreshing the page</li>
                    <li>• Disable any VPN or ad blockers</li>
                  </>
                )}
                {errorType === 'audio' && (
                  <>
                    <li>• Check your internet connection</li>
                    <li>• Try a different audio file</li>
                    <li>• Clear your browser cache</li>
                  </>
                )}
                {!['network', 'audio'].includes(errorType) && (
                  <>
                    <li>• Refresh the page to try again</li>
                    <li>• Check your internet connection</li>
                    <li>• Try again in a few moments</li>
                  </>
                )}
              </ul>
            </div>

            {/* Developer Details */}
            <details className="mt-6 text-left">
              <summary 
                className="cursor-pointer text-sm text-neutral-400 hover:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1"
                aria-label="Show technical error details for developers"
              >
                Show error details (for developers)
              </summary>
              <div className="mt-2 p-3 bg-background-interactive rounded text-xs font-mono text-neutral-300 overflow-auto max-h-40">
                {this.state.error && (
                  <div>
                    <strong>Error:</strong> {this.state.error.message}
                    <br />
                    <strong>Type:</strong> {errorType}
                    <br />
                    <strong>Retry Count:</strong> {this.state.retryCount}
                    <br />
                    <strong>Connection:</strong> {this.state.connectionStatus}
                    {this.state.errorInfo && (
                      <div className="mt-2">
                        <strong>Component stack:</strong>
                        <pre className="whitespace-pre-wrap">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </details>

            <div className="sr-only" role="status" aria-live="polite">
              {isRetrying 
                ? 'Retrying to recover from the error'
                : `An error has occurred: ${this.getErrorMessage()}. The user can try again or reload the page.`
              }
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}