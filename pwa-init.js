// PWA Installation & Auto-Update Handler

let deferredPrompt;
let swRegistration = null;

// Register Service Worker with AUTO UPDATE
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('✅ Service Worker registered:', registration.scope);
                swRegistration = registration;

                // Check for updates every 60 seconds
                setInterval(() => {
                    registration.update();
                }, 60000);

                // Listen for new service worker
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('🆕 New Service Worker found!');

                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('🔄 New version available!');
                            
                            // Show update banner
                            showUpdateBanner(() => {
                                // Tell the new SW to skip waiting
                                newWorker.postMessage({ type: 'SKIP_WAITING' });
                            });
                        }
                    });
                });

                // Listen for controller change (new SW activated)
                navigator.serviceWorker.addEventListener('controllerchange', () => {
                    console.log('🔄 Controller changed - reloading...');
                    // Reload the page to get new content
                    window.location.reload();
                });
            })
            .catch(error => {
                console.error('❌ Service Worker registration failed:', error);
            });

        // Listen for messages from SW
        navigator.serviceWorker.addEventListener('message', event => {
            if (event.data && event.data.type === 'SW_UPDATED') {
                console.log('📢 SW Updated to version:', event.data.version);
            }
        });
    });
}

// Show Update Banner
function showUpdateBanner(onUpdate) {
    // Remove any existing banner
    const existing = document.getElementById('update-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'update-banner';
    banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(135deg, #f2c230, #ffd95a);
        color: #0b233c;
        padding: 16px 20px;
        text-align: center;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(242, 194, 48, 0.4);
        animation: slideDown 0.5s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
    `;

    banner.innerHTML = `
        <span>🎉 Nieuwe versie beschikbaar!</span>
        <button id="update-btn" style="
            padding: 8px 20px;
            background: #0b233c;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.3s;
        ">
            Vernieuwen
        </button>
        <button id="dismiss-btn" style="
            padding: 8px 16px;
            background: transparent;
            color: #0b233c;
            border: 2px solid #0b233c;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.3s;
        ">
            Later
        </button>
    `;

    document.body.appendChild(banner);

    // Update button
    document.getElementById('update-btn').addEventListener('click', () => {
        banner.remove();
        onUpdate();
    });

    // Dismiss button
    document.getElementById('dismiss-btn').addEventListener('click', () => {
        banner.style.animation = 'slideUp 0.5s ease';
        setTimeout(() => banner.remove(), 500);
    });
}

// Install Prompt
window.addEventListener('beforeinstallprompt', (e) => {
    console.log('💾 Install prompt available');
    e.preventDefault();
    deferredPrompt = e;
    showInstallButton();
});

// Show Install Button
function showInstallButton() {
    const installBtn = document.createElement('button');
    installBtn.textContent = '📱 Installeer App';
    installBtn.className = 'btn btn--accent install-btn';
    installBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        animation: slideIn 0.5s ease;
    `;

    installBtn.onclick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response: ${outcome}`);

        if (outcome === 'accepted') {
            console.log('✅ App installed');
            installBtn.remove();
        }

        deferredPrompt = null;
    };

    document.body.appendChild(installBtn);

    // Auto-hide after 10 seconds
    setTimeout(() => {
        if (installBtn.parentNode) {
            installBtn.style.animation = 'slideOut 0.5s ease';
            setTimeout(() => installBtn.remove(), 500);
        }
    }, 10000);
}

// ===== PUSH NOTIFICATIONS =====

// Request Permission
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('❌ Browser supports geen notificaties');
        return false;
    }

    if (Notification.permission === 'granted') {
        console.log('✅ Notificatie permissie al gegeven');
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            console.log('✅ Notificatie permissie gegeven');
            await subscribeToPush();
            return true;
        }
    }

    console.log('❌ Notificatie permissie geweigerd');
    return false;
}

// Subscribe to Push
async function subscribeToPush() {
    if (!swRegistration) {
        console.log('⏳ Wachten op Service Worker...');
        return;
    }

    try {
        let subscription = await swRegistration.pushManager.getSubscription();

        if (!subscription) {
            const vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY_HERE';
            const convertedKey = urlBase64ToUint8Array(vapidPublicKey);

            subscription = await swRegistration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: convertedKey
            });

            console.log('✅ Push subscription:', subscription);
            await saveSubscription(subscription);
        }

        return subscription;
    } catch (error) {
        console.error('❌ Push subscription failed:', error);
    }
}

async function saveSubscription(subscription) {
    console.log('Subscription to save:', JSON.stringify(subscription));
}

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// Export functions
window.requestNotificationPermission = requestNotificationPermission;

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
    @keyframes slideDown {
        from { transform: translateY(-100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    @keyframes slideUp {
        from { transform: translateY(0); opacity: 1; }
        to { transform: translateY(-100%); opacity: 0; }
    }
`;
document.head.appendChild(style);