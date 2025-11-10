import { Sound } from './audio';

export interface QueueItem extends Sound {
  id: string;
  addedAt: number;
  duration?: number;
  fadeInStart?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  sounds: QueueItem[];
  createdAt: number;
  updatedAt: number;
  isFavorite: boolean;
  isPreset: boolean;
  description?: string;
  coverImage?: string;
}

export interface AudioQueue {
  items: QueueItem[];
  currentIndex: number;
  isPlaying: boolean;
  isShuffled: boolean;
  repeatMode: 'off' | 'one' | 'all';
  crossfadeDuration: number; // in seconds
  totalDuration: number;
}

export interface SleepTimerSettings {
  enabled: boolean;
  duration: number; // in minutes
  playlistId?: string;
  advanceThroughPlaylist: boolean;
  crossfadeEnabled: boolean;
  volumeCurve: 'linear' | 'ease-out' | 'fade-down';
  finalVolume?: number; // for fade-down curve
}

export interface PresetPlaylist {
  id: string;
  name: string;
  description: string;
  sounds: string[]; // sound IDs
  icon: string;
  category: 'morning' | 'bedtime' | 'naptime' | 'focus';
  estimatedDuration: number; // in minutes
}

export const PRESET_PLAYLISTS: PresetPlaylist[] = [
  {
    id: 'morning-routine',
    name: 'Morning Routine',
    description: 'Gentle sounds to start the day peacefully',
    sounds: ['rainfall', 'white-noise', 'fan-ac'],
    icon: '🌅',
    category: 'morning',
    estimatedDuration: 30
  },
  {
    id: 'bedtime-soothing',
    name: 'Bedtime Soothing',
    description: 'Calming sounds for peaceful sleep transition',
    sounds: ['white-noise', 'heartbeat', 'ocean-waves'],
    icon: '🌙',
    category: 'bedtime',
    estimatedDuration: 60
  },
  {
    id: 'naptime-comfort',
    name: 'Naptime Comfort',
    description: 'Soft sounds for restful daytime sleep',
    sounds: ['brown-noise', 'wind', 'rainfall'],
    icon: '😴',
    category: 'naptime',
    estimatedDuration: 45
  },
  {
    id: 'focus-relaxation',
    name: 'Focus & Relaxation',
    description: 'Ambient sounds for concentration and calm',
    sounds: ['fan-ac', 'white-noise', 'fireplace'],
    icon: '🧘',
    category: 'focus',
    estimatedDuration: 90
  }
];

export interface QueueControls {
  canGoBack: boolean;
  canGoForward: boolean;
  canClear: boolean;
  hasItems: boolean;
  totalItems: number;
  currentPosition: number;
}

export interface PlaylistControls {
  canEdit: boolean;
  canDelete: boolean;
  canDuplicate: boolean;
  canExport: boolean;
  isCustom: boolean;
}

export interface CrossfadeSettings {
  enabled: boolean;
  duration: number; // in seconds
  fadeInOverlap: number; // in seconds
  fadeOutOverlap: number; // in seconds
}

export interface QueuePersistenceData {
  queue: AudioQueue;
  playlists: Playlist[];
  favorites: string[]; // playlist IDs
  lastUpdated: number;
  version: string;
}