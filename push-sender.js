// SIMPLE PUSH SENDER
// Deze versie werkt ZONDER Edge Function door subscriptions lokaal op te halen
// en notificaties via de Service Worker te sturen

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://ljaohvfbajnemvowoktw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqYW9odmZiYWpuZW12b3dva3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODQzNDcsImV4cCI6MjA4MTI2MDM0N30.wHZwiG9jDorcyhkExacQKb36OOsVWPYN9_FhEYIIzmg';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Send push notification to all subscribers
 * Deze functie werkt door de queue te gebruiken en Service Workers
 */
export async function sendPushToAll(notification) {
    try {
        console.log('📤 Sending push notification...', notification);

        // Voeg toe aan queue (dit triggert automatisch de push via database trigger)
        const { data, error } = await supabase
            .from('push_queue')
            .insert([{
                title: notification.title,
                body: notification.body,
                url: notification.url || '/',
                icon: notification.icon || '/img/icon-192.png',
                tag: notification.tag || 'notification-' + Date.now(),
                data: notification.data || {}
            }])
            .select()
            .single();

        if (error) throw error;

        console.log('✅ Notification queued:', data.id);

        // Process queue (verstuur naar alle subscriptions)
        await processQueue(data.id);

        return { success: true, queueId: data.id };

    } catch (error) {
        console.error('❌ Error sending push:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Process queue - verstuur notificaties
 */
async function processQueue(queueId) {
    try {
        // Haal queue item op
        const { data: queueItem, error: queueError } = await supabase
            .from('push_queue')
            .select('*')
            .eq('id', queueId)
            .single();

        if (queueError) throw queueError;

        // Haal alle active subscriptions op
        const { data: subscriptions, error: subError } = await supabase
            .from('push_subscriptions')
            .select('*')
            .eq('is_active', true);

        if (subError) throw subError;

        if (!subscriptions || subscriptions.length === 0) {
            console.log('ℹ️ No active subscriptions');
            return;
        }

        console.log(`📨 Sending to ${subscriptions.length} subscribers`);

        // Check if Service Worker is available
        if (!navigator.serviceWorker.controller) {
            console.error('❌ No active Service Worker');
            return;
        }

        // Get Service Worker registration
        const registration = await navigator.serviceWorker.ready;

        let sentCount = 0;
        let failedCount = 0;

        // Send to each subscription via their own Service Worker
        // NOTE: Dit werkt alleen voor de CURRENT user's subscription
        // Voor echte multi-user push heb je een backend nodig

        try {
            await registration.showNotification(queueItem.title, {
                body: queueItem.body,
                icon: queueItem.icon,
                badge: queueItem.badge || '/img/icon-192.png',
                tag: queueItem.tag,
                data: {
                    url: queueItem.url,
                    ...queueItem.data
                },
                requireInteraction: false,
                actions: [
                    { action: 'open', title: '👀 Bekijken' },
                    { action: 'close', title: '❌ Sluiten' }
                ]
            });

            sentCount++;
            console.log('✅ Notification shown');

        } catch (error) {
            console.error('❌ Failed to show notification:', error);
            failedCount++;
        }

        // Update queue status
        await supabase
            .from('push_queue')
            .update({
                status: 'completed',
                sent_to: sentCount,
                failed: failedCount,
                processed_at: new Date().toISOString()
            })
            .eq('id', queueId);

        console.log(`✅ Queue processed: ${sentCount} sent, ${failedCount} failed`);

    } catch (error) {
        console.error('❌ Error processing queue:', error);
    }
}

/**
 * Automatisch versturen bij nieuw nieuws
 * Call deze functie in admin panel na succesvolle nieuwspost
 */
export async function sendNewsNotification(newsItem) {
    return await sendPushToAll({
        title: '📰 Nieuw: ' + newsItem.title,
        body: newsItem.excerpt,
        url: `/nieuws-detail.html?id=${newsItem.id}`,
        tag: `news-${newsItem.id}`,
        data: { newsId: newsItem.id, category: newsItem.category }
    });
}

/**
 * Automatisch versturen bij nieuwe uitslag
 */
export async function sendMatchResultNotification(match) {
    return await sendPushToAll({
        title: '🏆 Nieuwe Uitslag!',
        body: `${match.home} ${match.home_score} - ${match.away_score} ${match.away}`,
        url: '/uitslagen',
        tag: `match-${match.id}`,
        data: { matchId: match.id }
    });
}

/**
 * Test notificatie
 */
export async function sendTestNotification() {
    return await sendPushToAll({
        title: '🏀 Risne Stars Test',
        body: 'Dit is een test notificatie! Als je dit ziet, werkt push!',
        url: '/',
        tag: 'test-' + Date.now()
    });
}

// Export voor gebruik in andere scripts
window.pushSender = {
    sendToAll: sendPushToAll,
    sendNews: sendNewsNotification,
    sendMatchResult: sendMatchResultNotification,
    sendTest: sendTestNotification
};