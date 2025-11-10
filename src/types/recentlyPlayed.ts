import { Sound } from './audio';

export interface RecentlyPlayedSound extends Sound {
  lastPlayed: number;
  playCount: number;
}

export const MAX_RECENTLY_PLAYED = 8;

export const RECENTLY_PLAYED_STORAGE_KEY = 'alora-recently-played';

export interface RecentlyPlayedStorage {
  sounds: RecentlyPlayedSound[];
  updatedAt: number;
}
