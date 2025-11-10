import { useState, useCallback, useEffect, useRef } from 'react';
import { 
  AudioQueue, 
  QueueItem, 
  Playlist, 
  SleepTimerSettings, 
  CrossfadeSettings,
  QueueControls,
  PlaylistControls,
  QueuePersistenceData
} from '../types/audioQueue';
import { SOUNDS } from '../types/audio';
import { useErrorLogging } from './useErrorLogging';

const QUEUE_STORAGE_KEY = 'alora-audio-queue-v1';
const PLAYLISTS_STORAGE_KEY = 'alora-playlists-v1';
const FAVORITES_STORAGE_KEY = 'alora-favorites-v1';

export const useAudioQueue = () => {
  const { logError } = useErrorLogging();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const crossfadeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);
  const queueEndTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Core queue state
  const [queue, setQueue] = useState<AudioQueue>({
    items: [],
    currentIndex: 0,
    isPlaying: false,
    isShuffled: false,
    repeatMode: 'off',
    crossfadeDuration: 2.5,
    totalDuration: 0
  });

  // Playlist state
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Sleep timer state
  const [sleepTimer, setSleepTimer] = useState<SleepTimerSettings>({
    enabled: false,
    duration: 30,
    advanceThroughPlaylist: true,
    crossfadeEnabled: true,
    volumeCurve: 'ease-out'
  });

  // Crossfade settings
  const [crossfadeSettings, setCrossfadeSettings] = useState<CrossfadeSettings>({
    enabled: true,
    duration: 2.5,
    fadeInOverlap: 1.5,
    fadeOutOverlap: 2.0
  });

  // Load persisted data on initialization
  useEffect(() => {
    try {
      // Load queue
      const savedQueue = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (savedQueue) {
        const queueData = JSON.parse(savedQueue) as QueuePersistenceData;
        if (queueData.queue && queueData.queue.items) {
          setQueue(prev => ({
            ...prev,
            ...queueData.queue,
            // Restore sound objects from IDs
            items: queueData.queue.items.map(item => {
              const sound = SOUNDS.find(s => s.id === item.id);
              return sound ? { ...item, ...sound } : item;
            })
          }));
        }
      }

      // Load playlists
      const savedPlaylists = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
      if (savedPlaylists) {
        const playlistsData = JSON.parse(savedPlaylists) as Playlist[];
        setPlaylists(playlistsData);
      }

      // Load favorites
      const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      logError(error, 'queue_data_load');
    }
  }, [logError]);

  // Persist queue data
  const persistQueueData = useCallback(() => {
    try {
      const data: QueuePersistenceData = {
        queue,
        playlists,
        favorites,
        lastUpdated: Date.now(),
        version: '1.0.0'
      };
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      logError(error, 'queue_data_save');
    }
  }, [queue, playlists, favorites, logError]);

  // Persist playlists
  const persistPlaylists = useCallback(() => {
    try {
      localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
    } catch (error) {
      logError(error, 'playlists_save');
    }
  }, [playlists, logError]);

  // Persist favorites
  const persistFavorites = useCallback(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      logError(error, 'favorites_save');
    }
  }, [favorites, logError]);

  // Update total duration when queue changes
  useEffect(() => {
    const totalDuration = queue.items.reduce((total, item) => {
      return total + (item.duration || 180); // Default 3 minutes per sound
    }, 0);
    setQueue(prev => ({ ...prev, totalDuration }));
  }, [queue.items]);

  // Auto-save when state changes
  useEffect(() => {
    persistQueueData();
  }, [persistQueueData]);

  useEffect(() => {
    persistPlaylists();
  }, [persistPlaylists]);

  useEffect(() => {
    persistFavorites();
  }, [persistFavorites]);

  // Clear timeouts on unmount
  useEffect(() => {
    return () => {
      if (crossfadeTimeoutRef.current) clearTimeout(crossfadeTimeoutRef.current);
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
      if (queueEndTimeoutRef.current) clearTimeout(queueEndTimeoutRef.current);
    };
  }, []);

  // Queue management functions
  const addToQueue = useCallback((sound: any, position?: number) => {
    const queueItem: QueueItem = {
      ...sound,
      id: `${sound.id}-${Date.now()}-${Math.random()}`,
      addedAt: Date.now()
    };

    setQueue(prev => {
      const newItems = [...prev.items];
      if (position !== undefined && position >= 0 && position < newItems.length) {
        newItems.splice(position, 0, queueItem);
      } else {
        newItems.push(queueItem);
      }
      return { ...prev, items: newItems };
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue(prev => {
      const newItems = prev.items.filter((_, i) => i !== index);
      let newCurrentIndex = prev.currentIndex;
      
      // Adjust current index if removing current or earlier item
      if (index < prev.currentIndex) {
        newCurrentIndex = Math.max(0, prev.currentIndex - 1);
      } else if (index === prev.currentIndex && newItems.length === 0) {
        newCurrentIndex = 0;
      }
      
      return { 
        ...prev, 
        items: newItems,
        currentIndex: newCurrentIndex
      };
    });
  }, []);

  const clearQueue = useCallback(() => {
    setQueue(prev => ({ 
      ...prev, 
      items: [], 
      currentIndex: 0,
      isPlaying: false
    }));
  }, []);

  const moveQueueItem = useCallback((fromIndex: number, toIndex: number) => {
    setQueue(prev => {
      const newItems = [...prev.items];
      const [movedItem] = newItems.splice(fromIndex, 1);
      newItems.splice(toIndex, 0, movedItem);
      
      // Update current index
      let newCurrentIndex = prev.currentIndex;
      if (fromIndex === prev.currentIndex) {
        newCurrentIndex = toIndex;
      } else if (fromIndex < prev.currentIndex && toIndex >= prev.currentIndex) {
        newCurrentIndex = Math.max(0, prev.currentIndex - 1);
      } else if (fromIndex > prev.currentIndex && toIndex <= prev.currentIndex) {
        newCurrentIndex = prev.currentIndex + 1;
      }
      
      return { 
        ...prev, 
        items: newItems,
        currentIndex: newCurrentIndex
      };
    });
  }, []);

  const getNextInQueue = useCallback(() => {
    const { items, currentIndex, isShuffled, repeatMode } = queue;
    
    if (items.length === 0) return null;
    
    if (repeatMode === 'one') {
      return items[currentIndex];
    }
    
    if (isShuffled) {
      // Get random item (not current)
      const availableIndices = items
        .map((_, index) => index)
        .filter(index => index !== currentIndex);
      
      if (availableIndices.length === 0) return items[currentIndex];
      
      const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      return { ...items[randomIndex], isShuffled: true };
    } else {
      const nextIndex = (currentIndex + 1) % items.length;
      if (nextIndex === 0 && repeatMode === 'off') {
        return null; // End of queue
      }
      return items[nextIndex];
    }
  }, [queue]);

  const getPreviousInQueue = useCallback(() => {
    const { items, currentIndex, isShuffled } = queue;
    
    if (items.length === 0) return null;
    
    if (isShuffled) {
      // Get random previous item (not current)
      const availableIndices = items
        .map((_, index) => index)
        .filter(index => index !== currentIndex);
      
      if (availableIndices.length === 0) return items[currentIndex];
      
      const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      return { ...items[randomIndex], isShuffled: true };
    } else {
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      return items[prevIndex];
    }
  }, [queue]);

  // Playlist management
  const createPlaylist = useCallback((name: string, sounds: any[] = []) => {
    const playlist: Playlist = {
      id: `playlist-${Date.now()}`,
      name,
      sounds: sounds.map(sound => ({
        ...sound,
        id: `${sound.id}-${Date.now()}-${Math.random()}`,
        addedAt: Date.now()
      })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isFavorite: false,
      isPreset: false
    };
    
    setPlaylists(prev => [...prev, playlist]);
    return playlist.id;
  }, []);

  const updatePlaylist = useCallback((playlistId: string, updates: Partial<Playlist>) => {
    setPlaylists(prev => prev.map(playlist => 
      playlist.id === playlistId 
        ? { ...playlist, ...updates, updatedAt: Date.now() }
        : playlist
    ));
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists(prev => prev.filter(playlist => playlist.id !== playlistId));
    setFavorites(prev => prev.filter(id => id !== playlistId));
  }, []);

  const duplicatePlaylist = useCallback((playlistId: string, newName?: string) => {
    const original = playlists.find(p => p.id === playlistId);
    if (!original) return null;
    
    return createPlaylist(
      newName || `${original.name} (Copy)`,
      original.sounds
    );
  }, [playlists, createPlaylist]);

  const toggleFavorite = useCallback((playlistId: string) => {
    setFavorites(prev => {
      const isFavorite = prev.includes(playlistId);
      const newFavorites = isFavorite 
        ? prev.filter(id => id !== playlistId)
        : [...prev, playlistId];
      
      // Update playlist's favorite status
      setPlaylists(playlists => playlists.map(playlist =>
        playlist.id === playlistId 
          ? { ...playlist, isFavorite: !isFavorite }
          : playlist
      ));
      
      return newFavorites;
    });
  }, []);

  // Shuffle and repeat controls
  const toggleShuffle = useCallback(() => {
    setQueue(prev => ({ ...prev, isShuffled: !prev.isShuffled }));
  }, []);

  const setRepeatMode = useCallback((mode: 'off' | 'one' | 'all') => {
    setQueue(prev => ({ ...prev, repeatMode: mode }));
  }, []);

  // Sleep timer management
  const startSleepTimer = useCallback(() => {
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
    }
    
    if (!sleepTimer.enabled) return;
    
    const endTime = Date.now() + (sleepTimer.duration * 60 * 1000);
    
    sleepTimerRef.current = setTimeout(() => {
      if (sleepTimer.advanceThroughPlaylist) {
        // Advance through playlist logic
        handleNext();
      } else {
        // Just stop
        setQueue(prev => ({ ...prev, isPlaying: false }));
      }
      
      setSleepTimer(prev => ({ ...prev, enabled: false }));
    }, sleepTimer.duration * 60 * 1000);
  }, [sleepTimer, queue]);

  // Queue controls
  const goToNext = useCallback(() => {
    const next = getNextInQueue();
    if (next) {
      setQueue(prev => ({ 
        ...prev, 
        currentIndex: prev.items.findIndex(item => item.id === next.id)
      }));
      
      // Handle crossfade
      if (crossfadeSettings.enabled && queue.isPlaying) {
        performCrossfade(next);
      }
    } else {
      // End of queue
      setQueue(prev => ({ ...prev, isPlaying: false }));
    }
  }, [getNextInQueue, crossfadeSettings.enabled, queue.isPlaying]);

  const goToPrevious = useCallback(() => {
    const previous = getPreviousInQueue();
    if (previous) {
      setQueue(prev => ({ 
        ...prev, 
        currentIndex: prev.items.findIndex(item => item.id === previous.id)
      }));
    }
  }, [getPreviousInQueue]);

  // Crossfade implementation
  const performCrossfade = useCallback((nextSound: any) => {
    if (!audioRef.current) return;
    
    const currentAudio = audioRef.current;
    
    // Create new audio element for next sound
    const nextAudio = new Audio(nextSound.audioFile);
    nextAudio.loop = true;
    nextAudio.volume = 0; // Start silent
    
    // Fade out current
    const fadeOutInterval = setInterval(() => {
      currentAudio.volume = Math.max(0, currentAudio.volume - 0.1);
      if (currentAudio.volume <= 0.01) {
        clearInterval(fadeOutInterval);
        currentAudio.pause();
      }
    }, crossfadeSettings.fadeOutOverlap * 100);
    
    // Fade in next
    nextAudio.play().then(() => {
      const fadeInInterval = setInterval(() => {
        nextAudio.volume = Math.min(0.8, nextAudio.volume + 0.1);
        if (nextAudio.volume >= 0.8) {
          clearInterval(fadeInInterval);
        }
      }, crossfadeSettings.fadeInOverlap * 100);
      
      // Update audio reference after crossfade
      setTimeout(() => {
        audioRef.current = nextAudio;
      }, crossfadeSettings.duration * 1000);
    });
  }, [crossfadeSettings]);

  // Handle next/previous navigation
  const handleNext = useCallback(() => {
    goToNext();
  }, [goToNext]);

  const handlePrevious = useCallback(() => {
    goToPrevious();
  }, [goToPrevious]);

  // Get current queue item
  const getCurrentQueueItem = useCallback(() => {
    return queue.items[queue.currentIndex] || null;
  }, [queue]);

  // Get upcoming queue items
  const getUpcomingItems = useCallback((count: number = 3) => {
    const items = [];
    const { items: queueItems, currentIndex } = queue;
    
    for (let i = 1; i <= count && i < queueItems.length; i++) {
      const nextIndex = (currentIndex + i) % queueItems.length;
      items.push(queueItems[nextIndex]);
    }
    
    return items;
  }, [queue]);

  // Load playlist into queue
  const loadPlaylistIntoQueue = useCallback((playlistId: string, shuffle = false) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) return;
    
    const sounds = shuffle 
      ? [...playlist.sounds].sort(() => Math.random() - 0.5)
      : playlist.sounds;
    
    setQueue(prev => ({
      ...prev,
      items: sounds,
      currentIndex: 0,
      isShuffled: shuffle
    }));
  }, [playlists]);

  // Controls
  const queueControls: QueueControls = {
    canGoBack: queue.items.length > 1,
    canGoForward: queue.items.length > 1,
    canClear: queue.items.length > 0,
    hasItems: queue.items.length > 0,
    totalItems: queue.items.length,
    currentPosition: queue.currentIndex + 1
  };

  const playlistControls: PlaylistControls = {
    canEdit: true,
    canDelete: true,
    canDuplicate: true,
    canExport: true,
    isCustom: true
  };

  return {
    // State
    queue,
    playlists,
    favorites,
    sleepTimer,
    crossfadeSettings,
    
    // Queue operations
    addToQueue,
    removeFromQueue,
    clearQueue,
    moveQueueItem,
    getCurrentQueueItem,
    getUpcomingItems,
    
    // Playlist operations
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    duplicatePlaylist,
    toggleFavorite,
    loadPlaylistIntoQueue,
    
    // Playback controls
    handleNext,
    handlePrevious,
    toggleShuffle,
    setRepeatMode,
    
    // Timer controls
    startSleepTimer,
    setSleepTimer,
    
    // Settings
    setCrossfadeSettings,
    
    // Controls
    queueControls,
    playlistControls,
    
    // Navigation helpers
    getNextInQueue,
    getPreviousInQueue
  };
};