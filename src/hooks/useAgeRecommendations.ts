import { useMemo, useState, useEffect } from 'react';
import { Sound, SoundCategory } from '../types/audio';

export type BabyAge = '0-3' | '3-6' | '6-12' | '12+' | 'not-specified';

export interface AgeRecommendation {
  isRecommended: boolean;
  recommendationText: string;
  priority: 'high' | 'medium' | 'low';
}

const AGE_RECOMMENDATION_RULES: Record<BabyAge, {
  recommendedCategories: SoundCategory[];
  highPrioritySounds: string[]; // sound IDs
  mediumPrioritySounds: string[];
  recommendationText: string;
  maxVolume: number; // Maximum safe volume for age
  recommendedVolume: number; // Ideal volume for age
}> = {
  '0-3': {
    recommendedCategories: ['noise', 'womb'],
    highPrioritySounds: ['white-noise', 'pink-noise', 'heartbeat', 'shush'],
    mediumPrioritySounds: [],
    recommendationText: 'Ideal for newborns (0-3 months)',
    maxVolume: 45, // More conservative for newborns
    recommendedVolume: 40, // Optimal for newborns
  },
  '3-6': {
    recommendedCategories: ['noise', 'womb'],
    highPrioritySounds: ['white-noise', 'pink-noise', 'brown-noise', 'heartbeat'],
    mediumPrioritySounds: ['shush'],
    recommendationText: 'Great for 3-6 month olds',
    maxVolume: 50, // Standard AAP limit
    recommendedVolume: 45, // Safe for infants
  },
  '6-12': {
    recommendedCategories: ['noise', 'womb', 'nature', 'household'],
    highPrioritySounds: [],
    mediumPrioritySounds: [],
    recommendationText: 'Suitable for 6-12 month olds',
    maxVolume: 50, // Standard AAP limit
    recommendedVolume: 45, // Safe for older infants
  },
  '12+': {
    recommendedCategories: ['nature'],
    highPrioritySounds: ['rainfall', 'ocean-waves', 'wind'],
    mediumPrioritySounds: ['fireplace'],
    recommendationText: 'Most effective for 12+ months',
    maxVolume: 55, // Slightly higher for toddlers
    recommendedVolume: 50, // Still within AAP guidelines
  },
  'not-specified': {
    recommendedCategories: [],
    highPrioritySounds: [],
    mediumPrioritySounds: [],
    recommendationText: '',
    maxVolume: 50, // Default to safe limit
    recommendedVolume: 45, // Default to safe level
  }
};

export function useAgeRecommendations() {
  const [babyAge, setBabyAge] = useState<BabyAge>(() => {
    const saved = localStorage.getItem('alora-baby-age');
    return (saved as BabyAge) || 'not-specified';
  });

  // Persist to localStorage when age changes
  useEffect(() => {
    localStorage.setItem('alora-baby-age', babyAge);
  }, [babyAge]);

  const getRecommendation = useMemo(() => {
    return (sound: Sound): AgeRecommendation => {
      // If age is not specified, return no recommendation
      if (babyAge === 'not-specified') {
        return {
          isRecommended: false,
          recommendationText: '',
          priority: 'low'
        };
      }

      const rules = AGE_RECOMMENDATION_RULES[babyAge];
      
      // Check if sound is in high priority list
      if (rules.highPrioritySounds.includes(sound.id)) {
        return {
          isRecommended: true,
          recommendationText: rules.recommendationText,
          priority: 'high'
        };
      }

      // Check if sound is in medium priority list
      if (rules.mediumPrioritySounds.includes(sound.id)) {
        return {
          isRecommended: true,
          recommendationText: rules.recommendationText,
          priority: 'medium'
        };
      }

      // Check if sound category is recommended
      if (rules.recommendedCategories.includes(sound.category)) {
        return {
          isRecommended: true,
          recommendationText: rules.recommendationText,
          priority: 'low'
        };
      }

      return {
        isRecommended: false,
        recommendationText: '',
        priority: 'low'
      };
    };
  }, [babyAge]);

  const getMaxVolumeForAge = useMemo(() => {
    return AGE_RECOMMENDATION_RULES[babyAge].maxVolume;
  }, [babyAge]);

  const getRecommendedVolumeForAge = useMemo(() => {
    return AGE_RECOMMENDATION_RULES[babyAge].recommendedVolume;
  }, [babyAge]);

  const isVolumeSafeForAge = useMemo(() => {
    return (volume: number) => volume <= getMaxVolumeForAge;
  }, [getMaxVolumeForAge]);

  return {
    babyAge,
    setBabyAge,
    getRecommendation,
    getMaxVolumeForAge,
    getRecommendedVolumeForAge,
    isVolumeSafeForAge
  };
}
