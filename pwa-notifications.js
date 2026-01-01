// Push Notifications Handler - Client Side
// Dit bestand handelt de push notification subscriptions af

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://ljaohvfbajnemvowoktw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqYW9odmZiYWpuZW12b3dva3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODQzNDcsImV4cCI6MjA4MTI2MDM0N30.wHZwiG9jDorcyhkExacQKb36OOsVWPYN9_FhEYIIzmg';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// VERVANG DIT MET JE EIGEN VAPID PUBLIC KEY!
// Genereer deze met vapid-generator.html
const VAPID_PUBLIC_KEY = 'BFcMxPlC-xF5c839SQkOytATWJkX6412IpCMEJDhotZR0ILOiY19woh3yIgoYqpS8Yl1N_XiQH4NS755t0ZOZZk';

let isSubscribed = false;
let swRegistration = null;

// Initialize
export async function initPushNotifications() {
    console.log('🔔 Initializing push notifications...');

    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('❌ Push notifications not supported');
        return false;
    }

    try {
        // Wait for service worker
        swRegistration = await navigator.serviceWorker.ready;
        console.log('✅ Service Worker ready');

        // Check if already subscribed
        const subscription = await swRegistration.pushManager.getSubscription();
        isSubscribed = !(subscription === null);

        if (isSubscribed) {
            console.log('✅ Already subscribed to push');
            await updateSubscriptionOnServer(subscription);
        } else {
            console.log('⚠️ Not subscribed to push yet');
        }

        return true;
    } catch (error) {
        console.error('❌ Error initializing push:', error);
        return false;
    }
}

// Request permission and subscribe
export async function subscribeToPush() {
    console.log('📝 Requesting push subscription...');

    if (VAPID_PUBLIC_KEY === 'BFcMxPlC-xF5c839SQkOytATWJkX6412IpCMEJDhotZR0ILOiY19woh3yIgoYqpS8Yl1N_XiQH4NS755t0ZOZZk') {
        alert('⚠️ VAPID_PUBLIC_KEY moet nog worden ingesteld in pwa-notifications.js');
        console.error('VAPID key not configured');
        return false;
    }

    // Request notification permission
    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
        console.log('❌ Notification permission denied');
        return false;
    }

    console.log('✅ Notification permission granted');

    try {
        // Subscribe to push
        const subscription = await swRegistration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });

        console.log('✅ Push subscription created:', subscription.endpoint);

        // Save to database
        const saved = await saveSubscriptionToDatabase(subscription);

        if (saved) {
            isSubscribed = true;
            console.log('✅ Subscription saved to database');
            return true;
        } else {
            console.error('❌ Failed to save subscription');
            return false;
        }

    } catch (error) {
        console.error('❌ Failed to subscribe:', error);
        return false;
    }
}

// Unsubscribe
export async function unsubscribeFromPush() {
    try {
        const subscription = await swRegistration.pushManager.getSubscription();

        if (subscription) {
            await subscription.unsubscribe();
            await removeSubscriptionFromDatabase(subscription);
            isSubscribed = false;
            console.log('✅ Unsubscribed from push');
            return true;
        }

        return false;
    } catch (error) {
        console.error('❌ Error unsubscribing:', error);
        return false;
    }
}

// Save subscription to Supabase
async function saveSubscriptionToDatabase(subscription) {
    try {
        const subscriptionJson = subscription.toJSON();

        const { data, error } = await supabase
            .from('push_subscriptions')
            .insert([{
                endpoint: subscription.endpoint,
                p256dh: subscriptionJson.keys.p256dh,
                auth: subscriptionJson.keys.auth,
                user_agent: navigator.userAgent
            }])
            .select()
            .single();

        if (error) {
            // Check if already exists
            if (error.code === '23505') {
                console.log('ℹ️ Subscription already exists, updating...');
                return await updateSubscriptionOnServer(subscription);
            }
            throw error;
        }

        console.log('💾 Subscription saved:', data.id);
        return true;

    } catch (error) {
        console.error('❌ Error saving subscription:', error);
        return false;
    }
}

// Update subscription (refresh last_used)
async function updateSubscriptionOnServer(subscription) {
    try {
        const { error } = await supabase
            .from('push_subscriptions')
            .update({
                last_used: new Date().toISOString(),
                is_active: true
            })
            .eq('endpoint', subscription.endpoint);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error('❌ Error updating subscription:', error);
        return false;
    }
}

// Remove subscription from database
async function removeSubscriptionFromDatabase(subscription) {
    try {
        const { error } = await supabase
            .from('push_subscriptions')
            .delete()
            .eq('endpoint', subscription.endpoint);

        if (error) throw error;
        console.log('🗑️ Subscription removed from database');
        return true;
    } catch (error) {
        console.error('❌ Error removing subscription:', error);
        return false;
    }
}

// Check subscription status
export async function checkSubscriptionStatus() {
    try {
        if (!swRegistration) {
            await initPushNotifications();
        }

        const subscription = await swRegistration.pushManager.getSubscription();
        return {
            isSubscribed: subscription !== null,
            subscription: subscription
        };
    } catch (error) {
        console.error('❌ Error checking subscription:', error);
        return { isSubscribed: false, subscription: null };
    }
}

// Utility: Convert VAPID key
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

// Auto-initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPushNotifications);
} else {
    initPushNotifications();
}

// Export for use in other scripts
window.pushNotifications = {
    init: initPushNotifications,
    subscribe: subscribeToPush,
    unsubscribe: unsubscribeFromPush,
    checkStatus: checkSubscriptionStatus
};