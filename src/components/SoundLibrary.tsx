import React from 'react';
import { Sound, SoundCategory } from '../types/audio';
import { SkeletonSoundLibrary, ErrorState, LoadingSpinner } from './SkeletonLoader';
import { useAgeRecommendations, AgeRecommendation } from '../hooks/useAgeRecommendations';
import { Card, Button } from './ui';
import { motion } from 'framer-motion';

interface SoundLibraryProps {
  sounds: Sound[];
  currentSound: Sound | null;
  onSoundSelect: (sound: Sound) => void;
  isLoading?: boolean;
  isLoadingAudio?: boolean;
  audioLoadingSound?: Sound | null;
  error?: string | null;
  onRetry?: () => void;
  onAudioRetry?: () => void;
}

const SoundLibrary: React.FC<SoundLibraryProps> = ({ 
  sounds, 
  currentSound, 
  onSoundSelect,
  isLoading = false,
  isLoadingAudio = false,
  audioLoadingSound = null,
  error = null,
  onRetry,
  onAudioRetry
}) => {
  const { getRecommendation } = useAgeRecommendations();

  // Show loading state
  if (isLoading) {
    return <SkeletonSoundLibrary />;
  }
  
  // Show error state
  if (error) {
    return (
      <ErrorState
        title="Failed to Load Sounds"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  // Group sounds by category
  const groupedSounds = sounds.reduce((acc, sound) => {
    if (!acc[sound.category]) {
      acc[sound.category] = [];
    }
    acc[sound.category].push(sound);
    return acc;
  }, {} as Record<SoundCategory, Sound[]>);
  
  const categoryLabels: Record<SoundCategory, string> = {
    household: 'Household Sounds',
    nature: 'Nature Sounds',
    womb: 'Womb Sounds',
    noise: 'Pure Noise',
    fallback: 'Fallback Sounds'
  };
  
  const categoryIcons: Record<SoundCategory, string> = {
    household: '/icons/household-icon.png',
    nature: '/icons/nature-icon.png',
    womb: '/icons/womb-icon.png',
    noise: '/icons/noise-icon.png',
    fallback: '/icons/noise-icon.png'
  };

  return (
    <div className="space-y-8" role="region" aria-labelledby="sound-library-title">
      {/* All Sounds Section */}
      <div 
        className="space-y-4"
        role="region"
        aria-labelledby="all-sounds-title"
      >
        <h3 
          id="all-sounds-title"
          className="text-lg font-comfortaa font-semibold text-neutral-50 px-2"
        >
          All Sounds
        </h3>
        
        {Object.entries(groupedSounds).map(([category, categorySounds]) => {
          const categoryId = `category-${category}`;
          
          return (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3 px-2">
                <div className="touch-target-min w-8 h-8 flex items-center justify-center">
                  {categoryIcons[category as SoundCategory].startsWith('/') ? (
                    <img 
                      src={categoryIcons[category as SoundCategory]} 
                      alt={`${categoryLabels[category as SoundCategory]} category icon`}
                      className="w-full h-full object-contain"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="text-2xl" aria-hidden="true">{categoryIcons[category as SoundCategory]}</span>
                  )}
                </div>
                <h4 id={categoryId} className="text-lg font-comfortaa font-semibold text-neutral-50">
                  {categoryLabels[category as SoundCategory]}
                </h4>
              </div>
                
                <div
                  className="grid grid-cols-2 gap-6 touch-target-min"
                  role="group"
                  aria-labelledby={categoryId}
                  aria-describedby={`${categoryId}-description`}
                >
                  <span id={`${categoryId}-description`} className="sr-only">
                    Choose a {categoryLabels[category as SoundCategory].toLowerCase()} sound to play
                  </span>
                  {categorySounds.map((sound) => {
                    const recommendation = getRecommendation(sound);
                    return (
                      <SoundCard
                        key={sound.id}
                        sound={sound}
                        isActive={currentSound?.id === sound.id}
                        onClick={() => onSoundSelect(sound)}
                        categoryId={categoryId}
                        isLoading={isLoading}
                        isLoadingAudio={isLoadingAudio}
                        audioLoadingSound={audioLoadingSound}
                        onAudioRetry={onAudioRetry}
                        recommendation={recommendation}
                      />
                    );
                  })}
                </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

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
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setImageError(true);
  };
  
  // Reset image error when sound changes
  React.useEffect(() => {
    setImageError(false);
  }, [sound.id]);
  
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading || isThisSoundLoading}
      className={`relative touch-target-min rounded-xl p-4 transition-all duration-300 text-center group ${
        isActive
          ? // Enhanced active state styling
            'bg-gradient-to-br from-primary-500/20 to-primary-600/30 border-2 border-primary-400 shadow-[0_0_30px_rgba(14,116,144,0.4),0_8px_32px_rgba(14,116,144,0.3)] transform -translate-y-1 scale-[1.02] backdrop-blur-sm'
          : isLoading
          ? 'bg-background-interactive border border-background-interactive cursor-not-allowed opacity-75'
          : 'bg-background-elevated hover:shadow-[0_4px_20px_rgba(14,116,144,0.2)] hover:bg-background-interactive hover:transform hover:-translate-y-0.5'
      }`}
      aria-pressed={isActive}
      aria-label={`${isLoading ? 'Loading' : isThisSoundLoading ? 'Loading audio' : 'Select'} ${sound.name} sound${isActive ? ' (currently playing)' : ''}${recommendation?.isRecommended ? ` - ${recommendation.recommendationText}` : ''}`}
      aria-describedby={`${categoryId}-description`}
    >
      {/* Enhanced active state glow background */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary-400/10 via-transparent to-primary-600/10 animate-pulse-gentle" />
      )}
      
      {/* Recommendation Badge - High Priority */}
      {recommendation?.isRecommended && recommendation.priority === 'high' && !isActive && !isLoading && !isThisSoundLoading && (
        <div className="absolute -top-2 -left-2 z-10" title={recommendation.recommendationText}>
          <div className="relative">
            <div className="absolute inset-0 bg-amber-400 rounded-full animate-pulse opacity-50"></div>
            <div className="relative bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
          </div>
        </div>
      )}
      
      {/* Recommendation Badge - Medium/Low Priority */}
      {recommendation?.isRecommended && recommendation.priority !== 'high' && !isActive && !isLoading && !isThisSoundLoading && (
        <div className="absolute -top-2 -left-2 z-10" title={recommendation.recommendationText}>
          <div className="bg-gradient-to-r from-blue-500 to-blue-400 text-white text-xs font-semibold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        </div>
      )}
      
      {/* Now Playing Badge */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="relative">
            <div className="absolute inset-0 bg-primary-500 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-gradient-to-r from-primary-500 to-primary-400 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
              <svg className="w-3 h-3 animate-spin-slow" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.12 3.064a1 1 0 01.788 0l7 3.5a1 1 0 010 1.872l-7 3.5a1 1 0 01-.788 0l-7-3.5a1 1 0 010-1.872l7-3.5zM10 3a1 1 0 011 1v3.059a1 1 0 11-2 0V4a1 1 0 011-1z" clipRule="evenodd" />
                <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="2" fill="none" className="opacity-60" />
              </svg>
              <span className="hidden sm:inline">Now Playing</span>
              <span className="sm:hidden">▶</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Audio Loading Progress Badge */}
      {isThisSoundLoading && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="bg-gradient-to-r from-amber-500 to-orange-400 text-white text-xs font-semibold px-2 py-1 rounded-full border-2 border-white shadow-lg flex items-center gap-1">
            <LoadingSpinner size="sm" />
            <span className="hidden sm:inline">Loading</span>
          </div>
        </div>
      )}
      
      <div className={`w-16 h-16 mx-auto mb-3 flex items-center justify-center relative transition-all duration-300 ${
        isActive ? 'transform scale-110' : ''
      }`}>
        {/* Audio Visualization for Active Sounds */}
        {isActive && !isLoading && !isThisSoundLoading && (
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 flex items-end gap-0.5">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-gradient-to-t from-primary-400 to-primary-300 rounded-full animate-waveform"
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
          <div className="absolute inset-0 flex items-center justify-center bg-background-elevated/80 rounded-lg z-10">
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
            } ${isLoading || isThisSoundLoading ? 'opacity-50' : ''}`}
            onError={handleImageError}
            loading="lazy"
          />
        ) : imageError && sound.icon.startsWith('/') ? (
          <span className={`text-4xl ${isActive ? 'drop-shadow-[0_0_8px_rgba(14,116,144,0.6)]' : ''}`}>
            {sound.icon}
          </span>
        ) : (
          <span className={`text-4xl ${isActive ? 'drop-shadow-[0_0_8px_rgba(14,116,144,0.6)]' : ''}`}>
            {sound.icon}
          </span>
        )}
        
        {/* Pulsing ring for active sound */}
        {isActive && !isLoading && !isThisSoundLoading && (
          <div className="absolute inset-0 rounded-full border-2 border-primary-400 animate-ping opacity-40" />
        )}
      </div>
      
      {/* Enhanced text with search highlighting */}
      <p className={`font-montserrat-light font-medium text-sm leading-tight transition-all duration-300 ${
        isActive 
          ? 'text-neutral-50 font-semibold text-shadow-sm' 
          : 'text-neutral-100'
      }`}>
        {isLoading ? 'Loading...' : isThisSoundLoading ? 'Loading Audio...' : sound.name}
      </p>
      
      {/* Description for better search results */}
      {sound.description && !isLoading && !isThisSoundLoading && (
        <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
          {sound.description}
        </p>
      )}
      
      {/* Enhanced active state indicator with multiple visual cues */}
      {isActive && !isLoading && !isThisSoundLoading && (
        <>
          {/* Multiple indicators for accessibility */}
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary-500 rotate-45" />
          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-primary-500 rotate-45" />
        </>
      )}
      
      {/* Loading indicator for audio */}
      {isThisSoundLoading && (
        <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-amber-500 rotate-45" />
      )}
      
      {/* Error state with retry */}
      {isThisSoundLoading && audioLoadingSound?.id === sound.id && onAudioRetry && (
        <div className="absolute -bottom-1 -right-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAudioRetry();
            }}
            className="w-5 h-5 bg-status-danger hover:bg-status-danger/80 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
            aria-label={`Retry loading ${sound.name}`}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      )}
    </button>
  );
};

export default SoundLibrary;
