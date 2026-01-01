// RISNE STARS SERVICE WORKER - AUTO UPDATE VERSION
// ⚠️ VERANDER DIT NUMMER BIJ ELKE DEPLOY!
const VERSION = 'v1.4.1';
const CACHE_NAME = `risne-stars-${VERSION}`;

const urlsToCache = [
    '/',
    '/index.html',
    '/nieuws.html',
    '/uitslagen.html',
    '/teams.html',
    '/sponsors.html',
    '/over-ons.html',
    '/contact.html',
    '/lid-worden.html',
    '/css/style.css',
    '/js/site.js',
    '/js/supabase-config.js',
    '/js/supabase-service.js',
    '/img/logo.png',
    '/img/hero.jpg',
    '/img/icon-192.png',
    '/img/icon-512.png',
    '/manifest.json'
];

// Install - cache resources
self.addEventListener('install', event => {
    console.log(`🔧 Service Worker ${VERSION} installing...`);

    // Skip waiting - force nieuwe versie meteen actief
    self.skipWaiting();

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(async (cache) => {
                console.log('📦 Caching files individually to identify errors');

                // We cache files one by one to avoid the whole block failing if one fails
                // and to log precisely which one failed.
                const results = await Promise.allSettled(
                    urlsToCache.map(url => {
                        const request = new Request(url + '?v=' + VERSION, { cache: 'reload' });
                        return cache.add(request)
                            .then(() => console.log(`✅ Cached: ${url}`))
                            .catch(err => console.error(`❌ Failed to cache ${url}:`, err));
                    })
                );

                return results;
            })
    );
});

// Activate - clean old caches IMMEDIATELY
self.addEventListener('activate', event => {
    console.log(`✅ Service Worker ${VERSION} activating...`);

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log('🗑️ Deleting old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => {
            // Take control of all clients immediately
            return self.clients.claim();
        }).then(() => {
            console.log('🎉 All clients updated to', VERSION);
            // Notify all clients to reload
            return self.clients.matchAll().then(clients => {
                clients.forEach(client => {
                    client.postMessage({
                        type: 'SW_UPDATED',
                        version: VERSION
                    });
                });
            });
        })
    );
});

// Fetch - Network First, then Cache (voor HTML/JS/CSS)
// Cache First voor images
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    // Image Strategy: Cache First
    if (event.request.destination === 'image') {
        event.respondWith(
            caches.match(event.request)
                .then(response => response || fetch(event.request))
        );
        return;
    }

    // HTML/JS/CSS Strategy: Network First (always fresh)
    if (
        event.request.destination === 'document' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.css')
    ) {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    // Clone and cache the fresh response
                    if (response && response.status === 200) {
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(event.request, responseToCache);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Fallback to cache if offline
                    return caches.match(event.request)
                        .then(response => response || caches.match('/index.html'));
                })
        );
        return;
    }

    // Default: Cache First, update in background
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                const fetchPromise = fetch(event.request)
                    .then(networkResponse => {
                        if (networkResponse && networkResponse.status === 200) {
                            const responseToCache = networkResponse.clone();
                            caches.open(CACHE_NAME).then(cache => {
                                cache.put(event.request, responseToCache);
                            });
                        }
                        return networkResponse;
                    });

                return response || fetchPromise;
            })
    );
});

// Push Notification
self.addEventListener('push', event => {
    console.log('📬 Push received:', event);

    let data = {
        title: 'Risne Stars',
        body: 'Er is een nieuw bericht beschikbaar',
        icon: '/img/icon-192.png',
        badge: '/img/icon-192.png',
        tag: 'risne-notification',
        requireInteraction: false,
        actions: []
    };

    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data.body = event.data.text();
        }
    }

    // Advanced notification options
    const options = {
        body: data.body,
        icon: data.icon || '/img/icon-192.png',
        badge: data.badge || '/img/icon-192.png',
        image: data.image || null,
        tag: data.tag || 'risne-stars-notification',
        vibrate: [200, 100, 200],
        timestamp: Date.now(),
        renotify: true,
        requireInteraction: data.requireInteraction || false,
        actions: data.actions || [
            { action: 'open', title: '👀 Bekijken' },
            { action: 'close', title: '❌ Sluiten' }
        ],
        data: {
            url: data.url || '/',
            type: data.type || 'generic',
            email: data.email || null // Background groundwork for contact-reply flow
        }
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification Click
self.addEventListener('notificationclick', event => {
    console.log('🔔 Notification clicked:', event);
    event.notification.close();

    const notificationData = event.notification.data || {};
    let urlToOpen = notificationData.url || '/';

    // Handle specific actions
    if (event.action === 'close') {
        return;
    }

    // Special handling for email replies (context: "email push")
    if (event.action === 'reply' && notificationData.email) {
        urlToOpen = `mailto:${notificationData.email}`;
    }

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(windowClients => {
                // If it's a mailto or external link, just open it
                if (urlToOpen.startsWith('mailto:') || urlToOpen.startsWith('http')) {
                    if (clients.openWindow) return clients.openWindow(urlToOpen);
                    return;
                }

                // Check if already open (match path to avoid domain issues)
                for (let client of windowClients) {
                    try {
                        const clientUrl = new URL(client.url).pathname;
                        const targetUrl = new URL(urlToOpen, location.origin).pathname;

                        if (clientUrl === targetUrl && 'focus' in client) {
                            return client.focus();
                        }
                    } catch (e) {
                        console.error('URL match error:', e);
                    }
                }

                // Open new window
                if (clients.openWindow) {
                    return clients.openWindow(urlToOpen);
                }
            })
    );
});

// Push Subscription Change (ensure continuity)
self.addEventListener('pushsubscriptionchange', event => {
    console.log('🔄 Push subscription changing...');
    event.waitUntil(
        self.registration.pushManager.getSubscription()
            .then(subscription => {
                if (subscription) {
                    console.log('♻️ Subscription refreshed:', subscription.endpoint);
                    // Next step: Update on Supabase via Background Sync
                }
            })
    );
});

// Background Sync
self.addEventListener('sync', event => {
    console.log('🔄 Background sync:', event.tag);
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    console.log('🔄 Syncing data in background...');
}

// Message handler - listen for skip waiting command
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('⏭️ Skipping waiting...');
        self.skipWaiting();
    }
});

console.log(`🚀 Service Worker ${VERSION} loaded`);