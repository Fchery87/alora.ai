export interface Sound {
  id: string;
  name: string;
  category: SoundCategory;
  audioFile: string;
  icon: string;
  description?: string;
}

export type SoundCategory = 'household' | 'nature' | 'womb' | 'noise' | 'fallback';

export interface PlaybackState {
  isPlaying: boolean;
  currentSound: Sound | null;
  volume: number; // 0-100 (representing 0-100dB)
  timer: TimerOption;
  colicMode: boolean;
  fadeInProgress: boolean;
  fadeOutProgress: boolean;
  // Loading states
  isLoading: boolean;
  isLoadingAudio: boolean;
  audioLoadError: string | null;
  // Retry state for failed audio loads
  audioRetryCount: number;
}

export type TimerOption = number | 'continuous';

export interface VolumeZone {
  min: number;
  max: number;
  label: 'safe' | 'caution' | 'danger';
  color: string;
}

export const VOLUME_ZONES: VolumeZone[] = [
  { min: 0, max: 50, label: 'safe', color: '#10B981' },
  { min: 50, max: 60, label: 'caution', color: '#F59E0B' },
  { min: 60, max: 100, label: 'danger', color: '#EF4444' }
];

export const SOUNDS: Sound[] = [
  // Household Sounds
  { 
    id: 'vacuum', 
    name: 'Vacuum', 
    category: 'household', 
    audioFile: '/audio/vacuum.mp3', 
    icon: '/icons/vacuum.png',
    description: 'Consistent vacuum cleaner sound for white noise'
  },
  { 
    id: 'hair-dryer', 
    name: 'Hair Dryer', 
    category: 'household', 
    audioFile: '/audio/hair_dryer.mp3', 
    icon: '/icons/hair-dryer.png',
    description: 'Gentle hair dryer noise for soothing background sound'
  },
  { 
    id: 'fan-ac', 
    name: 'Fan/AC', 
    category: 'household', 
    audioFile: '/audio/fan.mp3', 
    icon: '/icons/fan-ac.png',
    description: 'Air conditioner and fan white noise'
  },
  
  // Nature Sounds
  { 
    id: 'rainfall', 
    name: 'Rain', 
    category: 'nature', 
    audioFile: '/audio/rainfall.mp3', 
    icon: '/icons/rain.png',
    description: 'Gentle rainfall sounds from nature'
  },
  { 
    id: 'ocean-waves', 
    name: 'Ocean Waves', 
    category: 'nature', 
    audioFile: '/audio/ocean_waves.mp3', 
    icon: '/icons/ocean-waves.png',
    description: 'Rhythmic ocean waves lapping on the shore'
  },
  { 
    id: 'wind', 
    name: 'Wind', 
    category: 'nature', 
    audioFile: '/audio/wind.mp3', 
    icon: '/icons/wind.png',
    description: 'Gentle wind sounds through trees'
  },
  { 
    id: 'fireplace', 
    name: 'Fireplace', 
    category: 'nature', 
    audioFile: '/audio/fireplace.mp3', 
    icon: '/icons/fireplace.png',
    description: 'Crackling fireplace with warm ambiance'
  },
  
  // Womb Sounds
  { 
    id: 'heartbeat', 
    name: 'Heartbeat', 
    category: 'womb', 
    audioFile: '/audio/heartbeat.mp3', 
    icon: '/icons/heartbeat.png',
    description: 'Natural heartbeat sounds like in the womb'
  },
  { 
    id: 'shush', 
    name: 'Shush', 
    category: 'womb', 
    audioFile: '/audio/shush.mp3', 
    icon: '/icons/shush.png',
    description: 'Gentle shushing sounds like parental comfort'
  },
  
  // Pure Noise
  { 
    id: 'white-noise', 
    name: 'White Noise', 
    category: 'noise', 
    audioFile: '/audio/white_noise.mp3', 
    icon: '/icons/white-noise.png',
    description: 'Pure white noise for consistent background sound'
  },
  { 
    id: 'pink-noise', 
    name: 'Pink Noise', 
    category: 'noise', 
    audioFile: '/audio/pink_noise.mp3', 
    icon: '/icons/white-noise.png',
    description: 'Pink noise with balanced frequencies for soothing sleep'
  },
  { 
    id: 'brown-noise', 
    name: 'Brown Noise', 
    category: 'noise', 
    audioFile: '/audio/brown_noise.mp3', 
    icon: '/icons/brown-noise.png',
    description: 'Brown noise with deeper, warmer tones'
  }
];

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  progress: number;
}

export interface AppLoadingState {
  isInitializing: boolean;
  audioAssetsLoaded: boolean;
  soundsLoaded: boolean;
  settingsLoaded: boolean;
  globalError: string | null;
}
