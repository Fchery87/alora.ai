import React from 'react';

interface SkeletonProps {
  className?: string;
  animated?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  className = '', 
  animated = true 
}) => {
  return (
    <div 
      className={`bg-background-interactive ${
        animated ? 'animate-pulse' : ''
      } ${className}`}
      style={{
        background: animated 
          ? 'linear-gradient(90deg, rgba(55, 65, 81, 0.4) 25%, rgba(75, 85, 99, 0.6) 50%, rgba(55, 65, 81, 0.4) 75%)'
          : undefined,
        backgroundSize: animated ? '200% 100%' : undefined,
        animation: animated ? 'shimmer 2s infinite' : undefined,
      }}
    />
  );
};

// Keyframes for shimmer effect
const shimmerKeyframes = `
  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
`;

// Add keyframes to document if not already present
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = shimmerKeyframes;
  document.head.appendChild(styleElement);
}

interface SkeletonCardProps {
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ className = '' }) => {
  return (
    <div className={`bg-background-elevated rounded-xl p-4 ${className}`}>
      <div className="w-16 h-16 mx-auto mb-3 rounded-lg">
        <Skeleton className="w-full h-full rounded-lg" />
      </div>
      <Skeleton className="h-4 mx-auto w-20 rounded" />
    </div>
  );
};

interface SkeletonSoundLibraryProps {
  className?: string;
}

export const SkeletonSoundLibrary: React.FC<SkeletonSoundLibraryProps> = ({ 
  className = '' 
}) => {
  return (
    <div className={`space-y-8 ${className}`}>
      {/* Category Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 px-2">
          <Skeleton className="w-8 h-8 rounded" />
          <Skeleton className="h-6 w-32 rounded" />
        </div>
        
        {/* Sound Cards Grid */}
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
      
      {/* Second Category */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 px-2">
          <Skeleton className="w-8 h-8 rounded" />
          <Skeleton className="h-6 w-36 rounded" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div 
      className={`${sizeClasses[size]} border-2 border-background-interactive border-t-primary-500 rounded-full animate-spin ${className}`}
    />
  );
};

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  progress?: number;
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isVisible,
  message = 'Loading...',
  progress,
  className = ''
}) => {
  if (!isVisible) return null;

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ${className}`}>
      <div className="bg-background-elevated rounded-xl p-6 max-w-sm mx-4 text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-neutral-100 font-medium mb-2">{message}</p>
        {progress !== undefined && (
          <div className="w-full bg-background-interactive rounded-full h-2 overflow-hidden">
            <div 
              className="bg-primary-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  showRetryButton?: boolean;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  showRetryButton = true,
  className = ''
}) => {
  return (
    <div className={`bg-background-elevated rounded-xl p-6 text-center ${className}`}>
      <div className="w-16 h-16 mx-auto mb-4 bg-status-danger/20 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-status-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      
      <h3 className="text-lg font-comfortaa font-semibold text-neutral-100 mb-2">
        {title}
      </h3>
      
      <p className="text-sm text-neutral-400 mb-4 leading-relaxed">
        {message}
      </p>
      
      {showRetryButton && onRetry && (
        <button
          onClick={onRetry}
          className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg font-semibold text-white transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
};