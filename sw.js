const CACHE_ESTATICO = 'skydash-estatico-v1';
const CACHE_DINAMICO = 'skydash-dinamico-v1';

const RECURSOS_ESTATICOS = [
    './',
    './index.html',
    './manifest.json',
    './js/app.js',
    './js/api.js',
    './js/ui.js',
    './js/mapa.js',
    './js/almacenamiento.js',
    'https://cdn.tailwindcss.com',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

// Instalación
self.addEventListener('install', e => {
    const cacheEst = caches.open(CACHE_ESTATICO).then(cache => {
        // Intentar guardar, no fallar si algun CDN falla en SW
        return Promise.allSettled(RECURSOS_ESTATICOS.map(url => cache.add(url)));
    });
    e.waitUntil(cacheEst);
    self.skipWaiting();
});

// Activación
self.addEventListener('activate', e => {
    const limpiarCaches = caches.keys().then(claves => {
        return Promise.all(
            claves.map(clave => {
                if (clave !== CACHE_ESTATICO && clave !== CACHE_DINAMICO) {
                    return caches.delete(clave);
                }
            })
        );
    });
    e.waitUntil(limpiarCaches);
    self.clients.claim();
});

// Intercepción de peticiones (Fetch)
self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);

    // Estrategia Network First (con fallback a cache) para APIs de datos
    if (url.hostname.includes('api.open-meteo.com') || url.hostname.includes('nominatim.openstreetmap.org')) {
        const networkFirst = fetch(e.request)
            .then(res => {
                if (!res || res.status !== 200) {
                    return caches.match(e.request);
                }
                const resClon = res.clone();
                caches.open(CACHE_DINAMICO).then(cache => cache.put(e.request, resClon));
                return res;
            })
            .catch(() => {
                // Fallback offline
                return caches.match(e.request);
            });
        
        e.respondWith(networkFirst);
    } 
    // Estrategia Cache First (con fallback a red) para recursos estáticos
    else {
        const cacheFirst = caches.match(e.request).then(res => {
            return res || fetch(e.request).then(fetchRes => {
                return fetchRes;
            });
        });
        e.respondWith(cacheFirst);
    }
});
