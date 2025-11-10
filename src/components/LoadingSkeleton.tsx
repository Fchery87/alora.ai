import React from 'react';

interface SkeletonProps {
  className?: string;
  animated?: boolean;
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  className = '', 
  animated = true,
  width,
  height
}) => {
  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div 
      className={`bg-background-interactive rounded ${
        animated ? 'animate-pulse' : ''
      } ${className}`}
      style={{
        background: animated 
          ? 'linear-gradient(90deg, rgba(55, 65, 81, 0.4) 25%, rgba(75, 85, 99, 0.6) 50%, rgba(55, 65, 81, 0.4) 75%)'
          : undefined,
        backgroundSize: animated ? '200% 100%' : undefined,
        animation: animated ? 'shimmer 2s infinite' : undefined,
        ...style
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
  
  @keyframes shimmer-fast {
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
  showImage?: boolean;
  showText?: boolean;
  textLines?: number;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ 
  className = '',
  showImage = true,
  showText = true,
  textLines = 1
}) => {
  return (
    <div className={`bg-background-elevated rounded-xl p-4 ${className}`}>
      {showImage && (
        <div className="w-16 h-16 mx-auto mb-3 rounded-lg">
          <Skeleton className="w-full h-full rounded-lg" animated />
        </div>
      )}
      
      {showText && (
        <div className="space-y-2">
          {Array.from({ length: textLines }).map((_, index) => (
            <Skeleton 
              key={index} 
              className="h-4 mx-auto rounded" 
              animated
              width={index === textLines - 1 ? '70%' : '80%'}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface SoundCardSkeletonProps {
  className?: string;
  delay?: number;
}

export const SoundCardSkeleton: React.FC<SoundCardSkeletonProps> = ({ 
  className = '',
  delay = 0
}) => {
  return (
    <div 
      className={`relative touch-target-min rounded-xl p-4 bg-background-elevated ${className}`}
      style={{ 
        animationDelay: `${delay}ms`,
        opacity: 0.7 
      }}
    >
      <div className="w-16 h-16 mx-auto mb-3 flex items-center justify-center relative">
        <Skeleton 
          className="w-full h-full rounded-lg" 
          animated 
          width="100%"
          height="100%"
        />
        
        {/* Animated shimmer overlay */}
        <div 
          className="absolute inset-0 rounded-lg overflow-hidden"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
            animation: 'shimmer 2s infinite'
          }}
        />
      </div>
      
      <Skeleton 
        className="h-4 mx-auto rounded" 
        animated 
        width="80%"
        height="16px"
      />
      
 {/* Pulsing dots for additional visual feedback */}
      <div className="flex justify-center mt-2 space-x-1">
        <div className="w-1 h-1 bg-primary-500/40 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
        <div className="w-1 h-1 bg-primary-500/40 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
        <div className="w-1 h-1 bg-primary-500/40 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
      </div>
    </div>
  );
};

interface SkeletonSoundLibraryProps {
  className?: string;
  categories?: number;
  itemsPerCategory?: number;
}

export const SkeletonSoundLibrary: React.FC<SkeletonSoundLibraryProps> = ({ 
  className = '',
  categories = 4,
  itemsPerCategory = [4, 6, 4, 5] // Different numbers for each category
}) => {
  return (
    <div className={`space-y-8 ${className}`}>
      {Array.from({ length: categories }).map((_, categoryIndex) => (
        <div key={categoryIndex} className="space-y-4">
          {/* Category Header */}
          <div className="flex items-center gap-3 px-2">
            <Skeleton className="w-8 h-8 rounded" animated />
            <Skeleton 
              className="h-6 rounded" 
              animated 
              width={`${30 + (categoryIndex * 10)}%`}
            />
          </div>
          
          {/* Sound Cards Grid */}
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: itemsPerCategory[categoryIndex] || 4 }).map((_, index) => (
              <SoundCardSkeleton 
                key={index} 
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

interface ProgressBarSkeletonProps {
  className?: string;
  progress?: number;
  animated?: boolean;
}

export const ProgressBarSkeleton: React.FC<ProgressBarSkeletonProps> = ({
  className = '',
  progress = 0,
  animated = true
}) => {
  return (
    <div className={`w-full bg-background-interactive rounded-full h-2 overflow-hidden ${className}`}>
      <div 
        className={`h-full rounded-full transition-all duration-500 ${
          animated ? 'bg-primary-500' : 'bg-background-interactive'
        }`}
        style={{ 
          width: `${progress}%`,
          animation: animated ? 'shimmer 2s infinite' : undefined
        }}
      />
    </div>
  );
};

interface ListSkeletonProps {
  items?: number;
  className?: string;
  showAvatar?: boolean;
  linesPerItem?: number;
}

export const ListSkeleton: React.FC<ListSkeletonProps> = ({
  items = 5,
  className = '',
  showAvatar = true,
  linesPerItem = 2
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="flex items-center space-x-4 p-3 rounded-lg">
          {showAvatar && (
            <Skeleton className="w-12 h-12 rounded-full" animated />
          )}
          <div className="flex-1 space-y-2">
            {Array.from({ length: linesPerItem }).map((_, lineIndex) => (
              <Skeleton 
                key={lineIndex}
                className="h-4 rounded" 
                animated
                width={lineIndex === linesPerItem - 1 ? '70%' : '90%'}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

interface CircleSkeletonProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animated?: boolean;
}

export const CircleSkeleton: React.FC<CircleSkeletonProps> = ({
  size = 'md',
  className = '',
  animated = true
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  return (
    <Skeleton 
      className={`${sizeClasses[size]} rounded-full ${className}`}
      animated={animated}
      width={sizeClasses[size]}
      height={sizeClasses[size]}
    />
  );
};

interface TextBlockSkeletonProps {
  lines?: number;
  className?: string;
  showLastLineShorter?: boolean;
}

export const TextBlockSkeleton: React.FC<TextBlockSkeletonProps> = ({
  lines = 3,
  className = '',
  showLastLineShorter = true
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton 
          key={index}
          className="h-4 rounded" 
          animated
          width={
            index === lines - 1 && showLastLineShorter 
              ? '60%' 
              : '100%'
          }
        />
      ))}
    </div>
  );
};