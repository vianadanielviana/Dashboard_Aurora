/**
 * Service Worker - Academia Lendária Dashboard
 * Provides offline support and caching strategies
 */

const CACHE_NAME = 'al-dashboard-v1';
const RUNTIME_CACHE = 'al-runtime-v1';

// Assets to cache immediately on install
const PRECACHE_ASSETS = [
    '/',
    '/index.html',
    '/login.html',
    '/register.html',
    '/styles/main.css',
    '/styles/auth.css',
    '/styles/components.css',
    '/styles/responsive.css',
    '/main.js',
    '/src/app.js',
    '/src/auth.js',
    '/src/charts.js',
    '/src/router.js',
    '/src/i18n.js',
    '/manifest.json'
];

// External resources to cache
const EXTERNAL_ASSETS = [
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap'
];

/**
 * Install Event - Precache static assets
 */
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Precaching app shell');
                return cache.addAll(PRECACHE_ASSETS);
            })
            .then(() => {
                // Cache external assets separately (may fail)
                return caches.open(RUNTIME_CACHE).then((cache) => {
                    return Promise.allSettled(
                        EXTERNAL_ASSETS.map((url) => cache.add(url))
                    );
                });
            })
            .then(() => self.skipWaiting())
    );
});

/**
 * Activate Event - Clean up old caches
 */
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME && name !== RUNTIME_CACHE)
                    .map((name) => {
                        console.log('[SW] Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

/**
 * Fetch Event - Serve from cache, fallback to network
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip cross-origin requests except for fonts
    if (url.origin !== location.origin && !url.href.includes('fonts.googleapis.com') && !url.href.includes('fonts.gstatic.com')) {
        return;
    }

    // Skip Supabase API calls - always fetch from network
    if (url.href.includes('supabase.co')) {
        return;
    }

    // For navigation requests, try network first (SPA)
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Cache the page
                    const responseClone = response.clone();
                    caches.open(RUNTIME_CACHE).then((cache) => {
                        cache.put(request, responseClone);
                    });
                    return response;
                })
                .catch(() => {
                    // Offline - serve from cache
                    return caches.match(request)
                        .then((cached) => cached || caches.match('/index.html'));
                })
        );
        return;
    }

    // For other requests - Cache First, Network Fallback
    event.respondWith(
        caches.match(request)
            .then((cached) => {
                if (cached) {
                    // Return cached version, but also update cache in background
                    event.waitUntil(
                        fetch(request).then((response) => {
                            if (response.ok) {
                                caches.open(RUNTIME_CACHE).then((cache) => {
                                    cache.put(request, response);
                                });
                            }
                        }).catch(() => { /* ignore network errors */ })
                    );
                    return cached;
                }

                // Not in cache - fetch from network
                return fetch(request)
                    .then((response) => {
                        // Cache valid responses
                        if (response.ok && request.method === 'GET') {
                            const responseClone = response.clone();
                            caches.open(RUNTIME_CACHE).then((cache) => {
                                cache.put(request, responseClone);
                            });
                        }
                        return response;
                    })
                    .catch(() => {
                        // Offline fallback for images
                        if (request.destination === 'image') {
                            return new Response(
                                `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
                                    <rect fill="#161616" width="100" height="100"/>
                                    <text fill="#888" x="50" y="50" text-anchor="middle" dy=".3em" font-family="sans-serif" font-size="12">Offline</text>
                                </svg>`,
                                { headers: { 'Content-Type': 'image/svg+xml' } }
                            );
                        }
                    });
            })
    );
});

/**
 * Background Sync - Retry failed requests when online
 */
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(
            // Implement sync logic here
            Promise.resolve()
        );
    }
});

/**
 * Push Notifications
 */
self.addEventListener('push', (event) => {
    if (!event.data) return;

    const data = event.data.json();
    const options = {
        body: data.body || 'Nova notificação',
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            url: data.url || '/'
        },
        actions: [
            { action: 'open', title: 'Abrir' },
            { action: 'close', title: 'Fechar' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title || 'Academia Lendária', options)
    );
});

/**
 * Notification Click Handler
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'close') return;

    const urlToOpen = event.notification.data?.url || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientList) => {
                // If there's already a window open, focus it
                for (const client of clientList) {
                    if (client.url === urlToOpen && 'focus' in client) {
                        return client.focus();
                    }
                }
                // Otherwise open a new window
                return clients.openWindow(urlToOpen);
            })
    );
});

/**
 * Message Handler - For communication with main app
 */
self.addEventListener('message', (event) => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }

    if (event.data.type === 'CACHE_URLS') {
        event.waitUntil(
            caches.open(RUNTIME_CACHE).then((cache) => {
                return cache.addAll(event.data.urls);
            })
        );
    }
});

console.log('[SW] Service Worker loaded');
