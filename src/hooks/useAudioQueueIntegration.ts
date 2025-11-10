import { useCallback } from 'react';
import { QueueItem, AudioQueue } from '../types/audioQueue';
import { SOUNDS } from '../types/audio';

export const useAudioQueueIntegration = (
  queue: AudioQueue,
  currentSound: any,
  onSoundSelect: (sound: any) => void,
  onPlay: () => void,
  onPause: () => void
) => {
  const getCurrentQueueItem = useCallback((): QueueItem | null => {
    return queue.items[queue.currentIndex] || null;
  }, [queue]);

  const getNextInQueue = useCallback((): QueueItem | null => {
    const { items, currentIndex, isShuffled, repeatMode } = queue;
    
    if (items.length === 0) return null;
    
    if (repeatMode === 'one') {
      return items[currentIndex];
    }
    
    if (isShuffled) {
      const availableIndices = items
        .map((_, index) => index)
        .filter(index => index !== currentIndex);
      
      if (availableIndices.length === 0) return items[currentIndex];
      
      const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      return items[randomIndex];
    } else {
      const nextIndex = (currentIndex + 1) % items.length;
      if (nextIndex === 0 && repeatMode === 'off') {
        return null; // End of queue
      }
      return items[nextIndex];
    }
  }, [queue]);

  const getUpcomingItems = useCallback((count: number = 3): QueueItem[] => {
    const items = [];
    const { items: queueItems, currentIndex } = queue;
    
    for (let i = 1; i <= count && i < queueItems.length; i++) {
      const nextIndex = (currentIndex + i) % queueItems.length;
      items.push(queueItems[nextIndex]);
    }
    
    return items;
  }, [queue]);

  const playNext = useCallback(() => {
    const next = getNextInQueue();
    if (next) {
      const sound = SOUNDS.find(s => s.id === next.id);
      if (sound) {
        onSoundSelect(sound);
        if (!queue.isPlaying) {
          setTimeout(onPlay, 100);
        }
      }
    }
  }, [getNextInQueue, onSoundSelect, onPlay, queue.isPlaying]);

  const playPrevious = useCallback(() => {
    const { items, currentIndex, isShuffled } = queue;
    
    if (items.length === 0) return;
    
    let prevIndex: number;
    
    if (isShuffled) {
      // Random previous for shuffle mode
      const availableIndices = items
        .map((_, index) => index)
        .filter(index => index !== currentIndex);
      
      if (availableIndices.length === 0) {
        prevIndex = currentIndex;
      } else {
        prevIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      }
    } else {
      prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
    }
    
    const sound = SOUNDS.find(s => s.id === items[prevIndex].id);
    if (sound) {
      onSoundSelect(sound);
      if (!queue.isPlaying) {
        setTimeout(onPlay, 100);
      }
    }
  }, [queue, onSoundSelect, onPlay]);

  const handleCurrentSoundEnd = useCallback(() => {
    const next = getNextInQueue();
    if (next) {
      const sound = SOUNDS.find(s => s.id === next.id);
      if (sound) {
        // Perform crossfade if enabled
        onSoundSelect(sound);
      }
    } else {
      // End of queue - stop playback
      onPause();
    }
  }, [getNextInQueue, onSoundSelect, onPause]);

  const togglePlayPause = useCallback(() => {
    if (queue.isPlaying) {
      onPause();
    } else {
      onPlay();
    }
  }, [queue.isPlaying, onPlay, onPause]);

  return {
    getCurrentQueueItem,
    getNextInQueue,
    getUpcomingItems,
    playNext,
    playPrevious,
    handleCurrentSoundEnd,
    togglePlayPause
  };
};