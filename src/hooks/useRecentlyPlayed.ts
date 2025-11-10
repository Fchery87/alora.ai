import { useState, useEffect, useCallback } from 'react';
import { 
  RecentlyPlayedSound, 
  RECENTLY_PLAYED_STORAGE_KEY, 
  RecentlyPlayedStorage, 
  MAX_RECENTLY_PLAYED 
} from '../types/recentlyPlayed';

export const useRecentlyPlayed = () => {
  const [recentlyPlayed, setRecentlyPlayed] = useState<RecentlyPlayedSound[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load recently played sounds from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENTLY_PLAYED_STORAGE_KEY);
      if (stored) {
        const parsed: RecentlyPlayedStorage = JSON.parse(stored);
        if (parsed.sounds && Array.isArray(parsed.sounds)) {
          // Sort by lastPlayed timestamp (most recent first) and limit to MAX_RECENTLY_PLAYED
          const sortedSounds = parsed.sounds
            .sort((a, b) => b.lastPlayed - a.lastPlayed)
            .slice(0, MAX_RECENTLY_PLAYED);
          setRecentlyPlayed(sortedSounds);
        }
      }
    } catch (error) {
      console.error('Failed to load recently played sounds:', error);
      // Clear corrupted storage
      localStorage.removeItem(RECENTLY_PLAYED_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save to localStorage whenever recently played changes
  useEffect(() => {
    if (!isLoading) {
      const storageData: RecentlyPlayedStorage = {
        sounds: recentlyPlayed,
        updatedAt: Date.now()
      };
      try {
        localStorage.setItem(RECENTLY_PLAYED_STORAGE_KEY, JSON.stringify(storageData));
      } catch (error) {
        console.error('Failed to save recently played sounds:', error);
      }
    }
  }, [recentlyPlayed, isLoading]);

  // Add or update a sound in recently played
  const addToRecentlyPlayed = useCallback((sound: RecentlyPlayedSound) => {
    setRecentlyPlayed(current => {
      const existingIndex = current.findIndex(s => s.id === sound.id);
      
      if (existingIndex >= 0) {
        // Update existing entry - increment play count and update timestamp
        const updated = [...current];
        updated[existingIndex] = {
          ...updated[existingIndex],
          lastPlayed: sound.lastPlayed,
          playCount: updated[existingIndex].playCount + 1
        };
        
        // Sort by lastPlayed and limit to MAX_RECENTLY_PLAYED
        return updated
          .sort((a, b) => b.lastPlayed - a.lastPlayed)
          .slice(0, MAX_RECENTLY_PLAYED);
      } else {
        // Add new entry
        const newEntry = { ...sound };
        const updated = [...current, newEntry];
        
        // Sort by lastPlayed and limit to MAX_RECENTLY_PLAYED
        return updated
          .sort((a, b) => b.lastPlayed - a.lastPlayed)
          .slice(0, MAX_RECENTLY_PLAYED);
      }
    });
  }, []);

  // Clear all recently played sounds
  const clearRecentlyPlayed = useCallback(() => {
    setRecentlyPlayed([]);
    try {
      localStorage.removeItem(RECENTLY_PLAYED_STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear recently played sounds:', error);
    }
  }, []);

  // Get formatted last played time
  const getLastPlayedTime = useCallback((timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) {
      return 'Just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      return new Date(timestamp).toLocaleDateString();
    }
  }, []);

  return {
    recentlyPlayed,
    isLoading,
    addToRecentlyPlayed,
    clearRecentlyPlayed,
    getLastPlayedTime
  };
};