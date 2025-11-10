import React from 'react';
import { motion } from 'framer-motion';
import { Sound } from '../types/audio';
import { Card } from './ui';
import { AgeRecommendation } from '../hooks/useAgeRecommendations';
import { LoadingSpinner } from './SkeletonLoader';

interface SoundCardProps {
  sound: Sound;
  isActive: boolean;
  onClick: () => void;
  categoryId: string;
  isLoading?: boolean;
  isLoadingAudio?: boolean;
  audioLoadingSound?: Sound | null;
  onAudioRetry?: () => void;
  recommendation?: AgeRecommendation;
}

const SoundCard: React.FC<SoundCardProps> = ({ 
  sound, 
  isActive, 
  onClick, 
  categoryId,
  isLoading = false,
  isLoadingAudio = false,
  audioLoadingSound = null,
  onAudioRetry,
  recommendation
}) => {
  const [imageError, setImageError] = React.useState(false);
  
  // Check if this specific sound is loading audio
  const isThisSoundLoading = isLoadingAudio && audioLoadingSound?.id === sound.id;
  
  // Handle image loading errors
  const handleImageError = () => {
    setImageError(true);
  };
  
  // Reset image error when sound changes
  React.useEffect(() => {
    setImageError(false);
  }, [sound.id]);
  
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={isLoading || isThisSoundLoading}
      className={`
        relative touch-target-lg rounded-2xl p-6 transition-all duration-300 text-center group
        ${isActive
          ? 'bg-gradient-to-br from-aqua-calm/20 to-aqua-calm/10 border-2 border-aqua-calm shadow-xl scale-[1.02]'
          : isLoading
          ? 'bg-bg-interactive border border-border/30 cursor-not-allowed opacity-75'
          : 'bg-calm-card hover:bg-bg-elevated/70 border border-border/20 hover:shadow-lg hover:transform hover:-translate-y-0.5'
        }
      `}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: isActive ? 1.02 : 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      aria-pressed={isActive}
      aria-label={`${isLoading ? 'Loading' : isThisSoundLoading ? 'Loading audio' : 'Select'} ${sound.name} sound${isActive ? ' (currently playing)' : ''}${recommendation?.isRecommended ? ` - ${recommendation.recommendationText}` : ''}`}
      aria-describedby={`${categoryId}-description`}
    >
      {/* Enhanced active state glow background */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-400/10 via-transparent to-primary-600/10 animate-pulse-gentle" />
      )}
      
      {/* Recommendation Badge - High Priority */}
      {recommendation?.isRecommended && recommendation.priority === 'high' && !isActive && !isLoading && !isThisSoundLoading && (
        <motion.div 
          className="absolute -top-2 -left-2 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          title={recommendation.recommendationText}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-amber-400 rounded-full animate-pulse opacity-50"></div>
            <div className="relative bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902l1.07 3.292a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3-2 2.034c-.3-.921-.921-1.603-.921-1.902l1.07 3.292a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3-2 2.034z" />
              </svg>
              <span>Recommended</span>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Recommendation Badge - Medium/Low Priority */}
      {recommendation?.isRecommended && recommendation.priority !== 'high' && !isActive && !isLoading && !isThisSoundLoading && (
        <motion.div 
          className="absolute -top-2 -left-2 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          title={recommendation.recommendationText}
        >
          <div className="bg-gradient-to-r from-blue-500 to-blue-400 text-white text-xs font-semibold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902l1.07 3.292a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3-2 2.034c-.3-.921-.921-1.603-.921-1.902l1.07 3.292a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3-2 2.034z" />
              </svg>
              <span>Recommended</span>
            </div>
        </motion.div>
      )}
      
      {/* Now Playing Badge */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <motion.div 
          className="absolute -top-2 -right-2 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-primary-500 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-gradient-to-r from-primary-500 to-primary-400 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
              <svg className="w-3 h-3 animate-spin-slow" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.12 3.064a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3 2 2.034c-.3-.921-.921-1.603-.921-1.902l1.07 3.292a1 1 0 011.351 0 1.351-1.351 0 1.351-.645 1.873l-3-2 2.034z" clipRule="evenodd" />
                <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="2" fill="none" className="opacity-60" />
              </svg>
              <span className="hidden sm:inline">Now Playing</span>
              <span className="sm:hidden">▶</span>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Audio Loading Progress Badge */}
      {isThisSoundLoading && (
        <motion.div 
          className="absolute -top-2 -right-2 z-10"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="bg-gradient-to-r from-amber-500 to-orange-400 text-white text-xs font-semibold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
            <LoadingSpinner size="sm" />
            <span className="hidden sm:inline">Loading</span>
          </div>
        </motion.div>
      )}
      
      <div className={`w-20 h-20 mx-auto mb-4 flex items-center justify-center relative transition-all duration-300 ${
        isActive ? 'transform scale-110' : ''
      }`}>
        {/* Audio Visualization for Active Sounds */}
        {isActive && !isLoading && !isThisSoundLoading && (
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 flex items-end gap-0.5">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-4 bg-gradient-to-t from-primary-400 to-primary-300 rounded-full animate-waveform"
                style={{
                  height: `${Math.random() * 8 + 4}px`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: `${0.8 + Math.random() * 0.4}s`
                }}
              />
            ))}
          </div>
        )}
        
        {/* Loading spinner overlay for this sound */}
        {isThisSoundLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-elevated/80 rounded-lg z-10">
            <LoadingSpinner size="sm" />
          </div>
        )}
        
        {/* Icon/Image with enhanced shadows */}
        {!imageError && sound.icon.startsWith('/') ? (
          <img 
            src={sound.icon} 
            alt={sound.name} 
            className={`w-full h-full object-contain filter drop-shadow-lg transition-all duration-300 ${
              isActive ? 'drop-shadow-[0_0_8px_rgba(14,116,144,0.6)]' : 'drop-shadow-sm'
            }`}
            onError={handleImageError}
            loading="lazy"
          />
        ) : imageError && sound.icon.startsWith('/') ? (
          <span className={`text-4xl ${isActive ? 'drop-shadow-[0_0_8px_rgba(14,116,144,0.6)]' : ''}`}>
            {sound.icon}
          </span>
        ) : (
          <span className="text-4xl">{sound.icon}</span>
        )}
        
        {/* Pulsing ring for active sound */}
        {isActive && !isLoading && !isThisSoundLoading && (
          <div className="absolute inset-0 rounded-full border-2 border-primary-400 animate-ping opacity-40" />
        )}
      </div>
      
      {/* Enhanced text with search highlighting */}
      <p className={`font-montserrat-light font-medium text-sm leading-tight transition-all duration-300 ${
        isActive 
          ? 'text-text-primary font-semibold text-shadow-sm' 
          : 'text-text-secondary'
      }`}>
        {isLoading ? 'Loading...' : isThisSoundLoading ? 'Loading Audio...' : sound.name}
      </p>
      
      {/* Description for better search results */}
      {sound.description && !isLoading && !isThisSoundLoading && (
        <p className="text-xs text-text-secondary mt-1 line-clamp-2">
          {sound.description}
        </p>
      )}
      
      {/* Enhanced active state indicator with multiple visual cues */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <>
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary-500 rotate-45"></div>
          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-primary-500 rotate-45"></div>
        </>
      )}
      
      {/* Error state with retry */}
      {isThisSoundLoading && onAudioRetry && (
        <div className="absolute -bottom-1 -right-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAudioRetry();
            }}
            className="w-5 h-5 bg-status-danger hover:bg-status-danger/80 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
            aria-label={`Retry loading ${sound.name}`}
            title={`Retry loading ${sound.name}`}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5a1 1 0 011 1h16a1 1 0 011-1V4a1 1 0 011-1H4a1 1 0 011-1zm0 6l4 4m0 0l6 6m0 0" />
            </svg>
          </button>
        </div>
      )}
    </motion.button>
  );
};

export default SoundCard;