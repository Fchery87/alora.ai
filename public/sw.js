// Simple service worker for PWA functionality
const CACHE_NAME = 'alora-baby-sleep-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/audio/white_noise.mp3',
  '/audio/ocean_waves.mp3',
  '/audio/rainfall.mp3',
  '/audio/fan.mp3',
  '/audio/vacuum.mp3',
  '/audio/hair_dryer.mp3',
  '/audio/wind.mp3',
  '/audio/fireplace.mp3',
  '/audio/heartbeat.mp3',
  '/audio/shush.mp3',
  '/audio/brown_noise.mp3'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
