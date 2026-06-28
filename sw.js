/**
• Strict Offline PWA Asset Cache Engine
*/
const CACHE_NAME = 'sleep-tracker-v1';
const ASSETS = [
'./',
'./index.html',
'./styles.css',
'./app.js',
'https://cdn.jsdelivr.net/npm/chart.js',
'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&display=swap'
];

self.addEventListener('install', (e) => {
e.waitUntil(
caches.open(CACHE_NAME).then((cache) => {
return cache.addAll(ASSETS);
})
);
});

self.addEventListener('fetch', (e) => {
e.respondWith(
caches.match(e.request).then((cachedResponse) => {
return cachedResponse || fetch(e.request).catch(() => {
// Soft fallback mechanism when connection completely drops
return new Response("Offline state content unresolved.");
});
})
);
});