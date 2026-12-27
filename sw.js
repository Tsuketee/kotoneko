// Service worker: ทำให้แอปเปิดได้ตอนออฟไลน์
const VERSION = 'v309';
const CACHE = 'kotoneko-' + VERSION;
const FILES = [
  './',
  'index.html',
  'about.html',
  'privacy.html',
  'terms.html',
  'css/style.css',
  'fonts/mali-thai-600-normal.woff2',
  'fonts/mali-latin-600-normal.woff2',
  'fonts/mali-thai-700-normal.woff2',
  'fonts/mali-latin-700-normal.woff2',
  'fonts/anuphan-thai-400-normal.woff2',
  'fonts/anuphan-latin-400-normal.woff2',
  'fonts/anuphan-thai-600-normal.woff2',
  'fonts/anuphan-latin-600-normal.woff2',
  'js/data/kanji-n5.js',
  'js/data/content.js',
  'js/data/strokes.js',
  'js/data/kana.js',
  'js/data/examples.js',
  'js/data/mnemonics.js',
  'js/data/pet-lines.js',
  'js/data/grammar.js',
  'js/data/places.js',
  'js/data/chats.js',
  'js/data/holidays.js',
  'js/data/cloud-config.js',
  'js/level.js',
  'js/core.js',
  'js/rand.js',
  'js/srs.js',
  'js/learn.js',
  'js/sound.js',
  'js/quiz.js',
  'js/mistakes.js',
  'js/kanachart.js',
  'js/dialogue.js',
  'js/write.js',
  'js/world.js', 'js/world-out.js', 'js/world-garden.js', 'js/world-room.js', 'js/world-station.js', 'js/world-tokyo.js', 'js/world-cafe.js', 'js/world-konbini.js', 'js/world-classroom.js', 'js/world-shrine.js', 'js/world-onsen.js', 'js/world-market.js',
  'js/scenes.js',
  'js/scenes-home.js',
  'js/scenes-town.js',
  'js/scenes-hill.js',
  'js/scenes-season.js',
  'js/scenes-wide.js',
  'js/petwalk.js', 'js/pixelcat.js',
  'js/pixeldog.js',
  'js/pixelrabbit.js',
  'js/pet.js',
  'js/onboard.js',
  'js/rewards.js',
  'js/place.js',
  'js/town.js',
  'js/profile.js',
  'js/koban.js',
  'js/accicon.js',
  'js/foodart.js',
  'js/shop.js',
  'js/konbini.js',
  'js/netshop.js',
  'js/shrcut.js',
  'js/shrine.js',
  'js/station.js',
  'js/trip.js',
  'js/onsen.js',
  'js/market.js',
  'js/plan.js', 'js/mapart.js', 'js/planmap.js',
  'js/grammar.js',
  'js/chatart.js',
  'js/chat.js',
  'js/chatlib.js',
  'js/stats.js',
  'js/cloud.js',
  'js/cloud-sync.js',
  'js/packs.js',
  'js/buy.js',
  'js/update.js',
  'js/main.js',
  'manifest.webmanifest',
  'img/home.jpg',
  'img/kanji.jpg',
  'img/write.jpg',
  'img/tokyo.jpg',
  'img/shop.jpg',
  'icons/icon.svg',
  'icons/apple-touch-icon-v3.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(hit => hit || fetch(e.request)));
});
