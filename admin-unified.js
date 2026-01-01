// Supabase setup
const { createClient } = supabase;
const SUPABASE_URL = 'https://ljaohvfbajnemvowoktw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqYW9odmZiYWpuZW12b3dva3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODQzNDcsImV4cCI6MjA4MTI2MDM0N30.wHZwiG9jDorcyhkExacQKb36OOsVWPYN9_FhEYIIzmg';
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// Auth
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (session) {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('logoutBtn').style.display = 'inline-block';

        // Show notification button
        const notifBtn = document.getElementById('notif-btn');
        if (notifBtn) notifBtn.style.display = 'inline-block';
    } else {
        document.getElementById('auth-section').style.display = 'block';
        document.getElementById('admin-panel').style.display = 'none';
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const { error } = await supabaseClient.auth.signInWithPassword({
            email: document.getElementById('auth-email').value,
            password: document.getElementById('auth-password').value
        });
        if (error) throw error;
        showNotification('✓ Ingelogd!', 'success');
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

window.logout = async () => await supabaseClient.auth.signOut();

// Tab switching
window.switchTab = function (tabName) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(tabName + '-tab').classList.add('active');

    // Load data for list views
    if (tabName === 'members') loadMembers();
    if (tabName === 'contacts') loadContactsList();
};

// View switching (add/list)
window.switchView = function (section, view) {
    const tab = document.getElementById(section + '-tab');
    tab.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    tab.querySelectorAll('.view-content').forEach(v => v.style.display = 'none');
    document.getElementById(section + '-' + view).style.display = 'block';

    if (view === 'list') {
        if (section === 'news') loadNewsList();
        if (section === 'teams') loadTeamsList();
        if (section === 'matches') loadMatchesList();
        if (section === 'sponsors') loadSponsorsList();
    }
};

// NEWS FORM
document.getElementById('news-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
        const { data, error } = await supabaseClient.from('news').insert([{
            title: fd.get('title'),
            date: fd.get('date'),
            category: fd.get('category'),
            author: fd.get('author') || 'Risne Stars',
            excerpt: fd.get('excerpt'),
            content: fd.get('content'),
            image: fd.get('image')
        }]).select().single();

        if (error) throw error;
        showNotification('✓ Nieuws gepubliceerd!', 'success');
        e.target.reset();

        // AUTO PUSH NOTIFICATION
        if (window.pushSender && data) {
            console.log('📤 Sending push notification for new news...');
            setTimeout(() => {
                window.pushSender.sendNews(data).then(result => {
                    if (result.success) {
                        showNotification('✓ Push notificatie verzonden!', 'success');
                    }
                });
            }, 1000);
        }
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

// TEAMS FORM
document.getElementById('teams-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
        const { error } = await supabaseClient.from('teams').insert([{
            name: fd.get('name'),
            coach: fd.get('coach'),
            competition: fd.get('competition'),
            training: fd.get('training'),
            player_count: parseInt(fd.get('playerCount')) || 0,
            description: fd.get('description'),
            image: fd.get('image'),
            stats: { wins: 0, losses: 0, avgPoints: 0, position: 0 }
        }]);
        if (error) throw error;
        showNotification('✓ Team toegevoegd!', 'success');
        e.target.reset();
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

// MATCHES FORM
document.getElementById('matches-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const matchData = {
        date: fd.get('date'),
        time: fd.get('time') || '',
        home: fd.get('home'),
        away: fd.get('away'),
        location: fd.get('location') || ''
    };
    const hs = fd.get('homeScore');
    const as = fd.get('awayScore');
    if (hs !== '' && as !== '') {
        matchData.home_score = parseInt(hs);
        matchData.away_score = parseInt(as);
    }
    try {
        const { error } = await supabaseClient.from('matches').insert([matchData]);
        if (error) throw error;
        showNotification('✓ Wedstrijd toegevoegd!', 'success');
        e.target.reset();
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

// SPONSORS FORM
document.getElementById('sponsors-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
        const { error } = await supabaseClient.from('sponsors').insert([{
            name: fd.get('name'),
            type: fd.get('type'),
            website: fd.get('website') || '',
            logo: fd.get('logo')
        }]);
        if (error) throw error;
        showNotification('✓ Sponsor toegevoegd!', 'success');
        e.target.reset();
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

// LIST VIEWS
async function loadNewsList() {
    try {
        const { data, error } = await supabaseClient.from('news').select('*').order('date', { ascending: false });
        if (error) throw error;
        const container = document.getElementById('news-list');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen nieuwsberichten</div>';
            return;
        }
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Titel</th><th>Datum</th><th>Categorie</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => `
                    <tr>
                        <td><div class="truncate">${item.title}</div></td>
                        <td>${formatDate(item.date)}</td>
                        <td>${item.category}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editNews(${item.id})">✏️</button>
                            <button class="action-btn btn-delete" onclick="deleteItem('news', ${item.id})">🗑️</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
    }
}

async function loadTeamsList() {
    try {
        const { data, error } = await supabaseClient.from('teams').select('*').order('name');
        if (error) throw error;
        const container = document.getElementById('teams-list');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen teams</div>';
            return;
        }
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Naam</th><th>Coach</th><th>Competitie</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.coach || '-'}</td>
                        <td>${item.competition || '-'}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editTeam(${item.id})">✏️</button>
                            <button class="action-btn btn-delete" onclick="deleteItem('teams', ${item.id})">🗑️</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
    }
}

async function loadMatchesList() {
    try {
        const { data, error } = await supabaseClient.from('matches').select('*').order('date', { ascending: false });
        if (error) throw error;
        const container = document.getElementById('matches-list');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen wedstrijden</div>';
            return;
        }
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Datum</th><th>Thuis</th><th>Uit</th><th>Score</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => `
                    <tr>
                        <td>${formatDate(item.date)}</td>
                        <td>${item.home}</td>
                        <td>${item.away}</td>
                        <td>${item.home_score !== null ? item.home_score + ' - ' + item.away_score : '-'}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editMatch(${item.id})">✏️</button>
                            <button class="action-btn btn-delete" onclick="deleteItem('matches', ${item.id})">🗑️</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
    }
}

async function loadSponsorsList() {
    try {
        const { data, error } = await supabaseClient.from('sponsors').select('*').order('name');
        if (error) throw error;
        const container = document.getElementById('sponsors-list');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen sponsoren</div>';
            return;
        }
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Naam</th><th>Type</th><th>Website</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.type}</td>
                        <td>${item.website || '-'}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editSponsor(${item.id})">✏️</button>
                            <button class="action-btn btn-delete" onclick="deleteItem('sponsors', ${item.id})">🗑️</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
    }
}

async function loadMembers() {
    try {
        const { data, error } = await supabaseClient
            .from('member_requests')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        const container = document.getElementById('members-tab');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen lid aanvragen</div>';
            return;
        }

        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Naam</th><th>Datum</th><th>Leeftijd</th><th>Status</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => {
            const age = item.geboortedatum ? calculateAge(item.geboortedatum) : '-';
            return `
                    <tr>
                        <td>
                            <div style="font-weight:600;">${item.voornaam} ${item.achternaam}</div>
                            <div style="font-size:0.85em; color:var(--muted);">${item.email}</div>
                        </td>
                        <td>${formatDate(item.created_at)}</td>
                        <td>${age} jaar</td>
                        <td><span class="status-badge status-${item.status}">${item.status === 'processed' ? 'Verwerkt' : 'Open'}</span></td>
                        <td>
                            <button class="action-btn btn-view" onclick="viewMember('${item.id}')">👁️</button>
                            <button class="action-btn btn-toggle" onclick="toggleMemberStatus('${item.id}', '${item.status}')">
                                ${item.status === 'processed' ? '↩️' : '✓'}
                            </button>
                            <button class="action-btn btn-delete" onclick="deleteMember('${item.id}')">🗑️</button>
                        </td>
                    </tr>
                `}).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
        container.innerHTML = '<div class="error-state">Fout bij laden gegevens</div>';
    }
}

window.viewMember = async function (id) {
    try {
        const { data, error } = await supabaseClient
            .from('member_requests')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h2>Lid Aanvraag Details</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; margin-bottom:24px;">
                        <div>
                            <h3 style="font-size:1rem; border-bottom:1px solid #eee; padding-bottom:8px; margin-bottom:12px; color:var(--blue-900);">Persoonlijk</h3>
                            <p><strong>Naam:</strong> ${data.voornaam} ${data.achternaam} (${data.initialen || '-'})</p>
                            <p><strong>Geslacht:</strong> ${data.geslacht || '-'}</p>
                            <p><strong>Geboortedatum:</strong> ${data.geboortedatum ? formatDate(data.geboortedatum) : '-'}</p>
                        </div>
                        <div>
                             <h3 style="font-size:1rem; border-bottom:1px solid #eee; padding-bottom:8px; margin-bottom:12px; color:var(--blue-900);">Contact</h3>
                            <p><strong>Email:</strong> <a href="mailto:${data.email}">${data.email}</a></p>
                            <p><strong>Mobiel:</strong> ${data.mobiel || '-'}</p>
                            <p><strong>Telefoon:</strong> ${data.telefoon || '-'}</p>
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; margin-bottom:24px;">
                        <div>
                            <h3 style="font-size:1rem; border-bottom:1px solid #eee; padding-bottom:8px; margin-bottom:12px; color:var(--blue-900);">Adres</h3>
                            <p>${data.straat || '-'} ${data.huisnummer || ''}</p>
                            <p>${data.postcode || '-'} ${data.woonplaats || ''}</p>
                        </div>
                        <div>
                            <h3 style="font-size:1rem; border-bottom:1px solid #eee; padding-bottom:8px; margin-bottom:12px; color:var(--blue-900);">Financieel</h3>
                            <p><strong>IBAN:</strong> ${data.iban || '-'}</p>
                            <p><strong>Tenaamstelling:</strong> ${data.rekeninghouder || '-'}</p>
                        </div>
                    </div>

                    <h3 style="font-size:1rem; border-bottom:1px solid #eee; padding-bottom:8px; margin-bottom:12px; color:var(--blue-900);">Overig</h3>
                    <p><strong>Ervaring:</strong> ${data.ervaring || '-'}</p>
                    <p><strong>Opmerking:</strong> ${data.opmerking || '-'}</p>
                    
                    <div style="margin-top:24px; padding-top:16px; border-top:1px solid #eee; display:flex; justify-content:space-between; align-items:center;">
                        <span class="status-badge status-${data.status}">${data.status === 'processed' ? 'Verwerkt' : 'Open'}</span>
                        <div style="font-size:0.85em; color:var(--muted);">Aangevraagd op: ${formatDate(data.created_at)}</div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.toggleMemberStatus = async function (id, currentStatus) {
    const newStatus = currentStatus === 'processed' ? 'pending' : 'processed';
    try {
        const { error } = await supabaseClient
            .from('member_requests')
            .update({ status: newStatus })
            .eq('id', id);

        if (error) throw error;
        showNotification(`✓ Aanvraag gemarkeerd als ${newStatus === 'processed' ? 'verwerkt' : 'open'}!`, 'success');
        loadMembers();
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.deleteMember = async function (id) {
    showConfirmDialog(
        'Weet je zeker dat je deze aanvraag wilt verwijderen? Dit kan niet ongedaan worden gemaakt.',
        async () => {
            try {
                const { error } = await supabaseClient
                    .from('member_requests')
                    .delete()
                    .eq('id', id);

                if (error) throw error;
                showNotification('✓ Aanvraag verwijderd!', 'success');
                loadMembers();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
            }
        }
    );
};

function calculateAge(dateString) {
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

async function loadContactsList() {
    try {
        const { data, error } = await supabaseClient.from('contact_submissions').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        const container = document.getElementById('contacts-tab');
        if (!data || data.length === 0) {
            container.innerHTML = '<div class="empty-state">Nog geen contact berichten</div>';
            return;
        }
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Naam</th><th>Email</th><th>Onderwerp</th><th>Datum</th><th>Status</th><th>Acties</th></tr></thead>
                <tbody>${data.map(item => `
                    <tr>
                        <td>${item.voornaam} ${item.achternaam}</td>
                        <td>${item.email}</td>
                        <td><div class="truncate">${item.onderwerp}</div></td>
                        <td>${formatDate(item.created_at)}</td>
                        <td><span class="status-badge status-${item.status}">${item.status === 'unread' ? 'Ongelezen' : 'Gelezen'}</span></td>
                        <td>
                            <button class="action-btn btn-view" onclick="viewContact('${item.id}')">👁️</button>
                            <button class="action-btn btn-toggle" onclick="toggleContactStatus('${item.id}', '${item.status}')">${item.status === 'unread' ? '✓' : '↩️'}</button>
                            <button class="action-btn btn-delete" onclick="deleteContact('${item.id}')">🗑️</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table>
        `;
    } catch (error) {
        console.error(error);
    }
}

// UTILITY FUNCTIONS

// Focus trap for modals (accessibility)
function trapFocus(modal) {
    const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Focus first element
    setTimeout(() => firstElement.focus(), 100);

    // Handle Tab key
    const handleTab = (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        } else if (e.key === 'Escape') {
            modal.remove();
        }
    };

    modal.addEventListener('keydown', handleTab);
}

// Improved confirmation dialog
function showConfirmDialog(message, onConfirm) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h2>Bevestiging</h2>
                <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
            </div>
            <div class="modal-body">
                <p>${message}</p>
                <div style="display: flex; gap: 12px; margin-top: 24px; justify-content: flex-end;">
                    <button class="btn btn--ghost" onclick="this.closest('.modal-overlay').remove()">Annuleren</button>
                    <button class="btn btn-delete" id="confirm-btn">Verwijderen</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Add focus trap
    trapFocus(modal);

    // Handle confirmation
    modal.querySelector('#confirm-btn').onclick = () => {
        onConfirm();
        modal.remove();
    };

    // Close on background click
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}

// DELETE
window.deleteItem = async function (table, id) {
    showConfirmDialog(
        'Weet je zeker dat je dit item wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.',
        async () => {
            try {
                const { error } = await supabaseClient.from(table).delete().eq('id', id);
                if (error) throw error;
                showNotification('✓ Verwijderd!', 'success');
                if (table === 'news') loadNewsList();
                if (table === 'teams') loadTeamsList();
                if (table === 'matches') loadMatchesList();
                if (table === 'sponsors') loadSponsorsList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
            }
        }
    );
};

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('nl-NL');
}

function showNotification(message, type) {
    const notif = document.createElement('div');
    notif.style.cssText = `position: fixed; top: 20px; right: 20px; padding: 16px 24px; border-radius: 12px; font-weight: 600; z-index: 10000; ${type === 'success' ? 'background: #dcfce7; color: #16a34a;' : 'background: #fee2e2; color: #dc2626;'}`;
    notif.textContent = message;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
}

// Test Notification Function
window.testNotification = async function () {
    console.log('🔔 Test notificatie gestart...');

    // Check if notifications are supported
    if (!('Notification' in window)) {
        alert('❌ Je browser ondersteunt geen notificaties');
        return;
    }

    // Check permission
    if (Notification.permission === 'denied') {
        alert('❌ Notificatie permissie is geweigerd. Sta dit toe in je browser instellingen.');
        return;
    }

    // Request permission if needed
    if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            alert('❌ Notificatie permissie geweigerd');
            return;
        }
    }

    // Check for service worker
    if (!navigator.serviceWorker.controller) {
        console.warn('⚠️ Geen active service worker, gebruik fallback');

        // Fallback: Simple browser notification
        new Notification('🏀 Risne Stars', {
            body: 'Test notificatie succesvol! Dit is een lokale browser notificatie.',
            icon: '/img/logo.png',
            badge: '/img/logo.png',
            tag: 'test-notification',
            requireInteraction: false
        });

        showNotification('✓ Test notificatie verzonden!', 'success');
        return;
    }

    // Use service worker for notification
    try {
        const registration = await navigator.serviceWorker.ready;

        await registration.showNotification('🏀 Risne Stars', {
            body: 'Test notificatie succesvol! Deze komt via de Service Worker.',
            icon: '/img/logo.png',
            badge: '/img/logo.png',
            tag: 'test-notification',
            requireInteraction: false,
            data: { url: '/nieuws' },
            actions: [
                { action: 'open', title: '👀 Bekijken', icon: '/img/logo.png' },
                { action: 'close', title: '❌ Sluiten' }
            ]
        });

        showNotification('✓ Test notificatie verzonden via Service Worker!', 'success');
        console.log('✅ Notificatie verzonden');

    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Notificatie fout: ' + error.message);
    }
};

// CONTACT MANAGEMENT FUNCTIONS
window.viewContact = async function (id) {
    try {
        const { data, error } = await supabaseClient.from('contact_submissions').select('*').eq('id', id).single();
        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Contact Bericht</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <p><strong>Naam:</strong> ${data.voornaam} ${data.achternaam}</p>
                    <p><strong>Email:</strong> <a href="mailto:${data.email}">${data.email}</a></p>
                    <p><strong>Telefoon:</strong> ${data.telefoon || '-'}</p>
                    <p><strong>Onderwerp:</strong> ${data.onderwerp}</p>
                    <p><strong>Datum:</strong> ${formatDate(data.created_at)}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-${data.status}">${data.status === 'unread' ? 'Ongelezen' : 'Gelezen'}</span></p>
                    <hr>
                    <p><strong>Bericht:</strong></p>
                    <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${data.bericht}</div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.toggleContactStatus = async function (id, currentStatus) {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    try {
        const { error } = await supabaseClient.from('contact_submissions').update({ status: newStatus }).eq('id', id);
        if (error) throw error;
        showNotification('✓ Status bijgewerkt!', 'success');
        loadContactsList();
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.deleteContact = async function (id) {
    showConfirmDialog(
        'Weet je zeker dat je dit contact bericht wilt verwijderen?',
        async () => {
            try {
                const { error } = await supabaseClient.from('contact_submissions').delete().eq('id', id);
                if (error) throw error;
                showNotification('✓ Verwijderd!', 'success');
                loadContactsList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
            }
        }
    );
};

// EDIT FUNCTIONS
window.editNews = async function (id) {
    try {
        const { data, error } = await supabaseClient.from('news').select('*').eq('id', id).single();
        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Nieuws Bewerken</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <form class="modal-body admin-form" id="edit-news-form">
                    <div class="form-group">
                        <label>Titel *</label>
                        <input type="text" name="title" value="${data.title}" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Datum *</label>
                            <input type="date" name="date" value="${data.date}" required>
                        </div>
                        <div class="form-group">
                            <label>Categorie</label>
                            <select name="category">
                                <option ${data.category === 'Wedstrijdverslag' ? 'selected' : ''}>Wedstrijdverslag</option>
                                <option ${data.category === 'Clubnieuws' ? 'selected' : ''}>Clubnieuws</option>
                                <option ${data.category === 'Evenement' ? 'selected' : ''}>Evenement</option>
                                <option ${data.category === 'Algemeen' ? 'selected' : ''}>Algemeen</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Auteur</label>
                        <input type="text" name="author" value="${data.author || ''}">
                    </div>
                    <div class="form-group">
                        <label>Samenvatting *</label>
                        <textarea name="excerpt" required>${data.excerpt}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Artikel *</label>
                        <textarea name="content" rows="8" required>${data.content}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Afbeelding URL *</label>
                        <input type="text" name="image" value="${data.image}" required>
                    </div>
                    <button type="submit" class="btn btn--accent">Opslaan</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        document.getElementById('edit-news-form').onsubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Opslaan...';
            btn.disabled = true;

            const fd = new FormData(form);
            try {
                const { error } = await supabaseClient.from('news').update({
                    title: fd.get('title'),
                    date: fd.get('date'),
                    category: fd.get('category'),
                    author: fd.get('author'),
                    excerpt: fd.get('excerpt'),
                    content: fd.get('content'),
                    image: fd.get('image')
                }).eq('id', id);
                if (error) throw error;
                showNotification('✓ Nieuws bijgewerkt!', 'success');
                modal.remove();
                loadNewsList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.editTeam = async function (id) {
    try {
        const { data, error } = await supabaseClient.from('teams').select('*').eq('id', id).single();
        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Team Bewerken</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <form class="modal-body admin-form" id="edit-team-form">
                    <div class="form-group">
                        <label>Team naam *</label>
                        <input type="text" name="name" value="${data.name}" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Coach</label>
                            <input type="text" name="coach" value="${data.coach || ''}">
                        </div>
                        <div class="form-group">
                            <label>Competitie</label>
                            <input type="text" name="competition" value="${data.competition || ''}">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Trainingstijden</label>
                            <input type="text" name="training" value="${data.training || ''}">
                        </div>
                        <div class="form-group">
                            <label>Aantal spelers</label>
                            <input type="number" name="playerCount" value="${data.player_count || 0}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Beschrijving</label>
                        <textarea name="description" rows="4">${data.description || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Team foto URL *</label>
                        <input type="text" name="image" value="${data.image}" required>
                    </div>
                    <button type="submit" class="btn btn--accent">Opslaan</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        document.getElementById('edit-team-form').onsubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Opslaan...';
            btn.disabled = true;

            const fd = new FormData(form);
            try {
                const { error } = await supabaseClient.from('teams').update({
                    name: fd.get('name'),
                    coach: fd.get('coach'),
                    competition: fd.get('competition'),
                    training: fd.get('training'),
                    player_count: parseInt(fd.get('playerCount')) || 0,
                    description: fd.get('description'),
                    image: fd.get('image')
                }).eq('id', id);
                if (error) throw error;
                showNotification('✓ Team bijgewerkt!', 'success');
                modal.remove();
                loadTeamsList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.editMatch = async function (id) {
    try {
        const { data, error } = await supabaseClient.from('matches').select('*').eq('id', id).single();
        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Wedstrijd Bewerken</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <form class="modal-body admin-form" id="edit-match-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Datum *</label>
                            <input type="date" name="date" value="${data.date}" required>
                        </div>
                        <div class="form-group">
                            <label>Tijd</label>
                            <input type="time" name="time" value="${data.time || ''}">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Thuisploeg *</label>
                            <input type="text" name="home" value="${data.home}" required>
                        </div>
                        <div class="form-group">
                            <label>Uitploeg *</label>
                            <input type="text" name="away" value="${data.away}" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Score Thuis</label>
                            <input type="number" name="homeScore" value="${data.home_score !== null ? data.home_score : ''}">
                        </div>
                        <div class="form-group">
                            <label>Score Uit</label>
                            <input type="number" name="awayScore" value="${data.away_score !== null ? data.away_score : ''}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Locatie</label>
                        <input type="text" name="location" value="${data.location || ''}">
                    </div>
                    <button type="submit" class="btn btn--accent">Opslaan</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        document.getElementById('edit-match-form').onsubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Opslaan...';
            btn.disabled = true;

            const fd = new FormData(form);
            const updateData = {
                date: fd.get('date'),
                time: fd.get('time') || '',
                home: fd.get('home'),
                away: fd.get('away'),
                location: fd.get('location') || ''
            };
            const hs = fd.get('homeScore');
            const as = fd.get('awayScore');
            if (hs !== '' && as !== '') {
                updateData.home_score = parseInt(hs);
                updateData.away_score = parseInt(as);
            }
            try {
                const { error } = await supabaseClient.from('matches').update(updateData).eq('id', id);
                if (error) throw error;
                showNotification('✓ Wedstrijd bijgewerkt!', 'success');
                modal.remove();
                loadMatchesList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

window.editSponsor = async function (id) {
    try {
        const { data, error } = await supabaseClient.from('sponsors').select('*').eq('id', id).single();
        if (error) throw error;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Sponsor Bewerken</h2>
                    <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">×</button>
                </div>
                <form class="modal-body admin-form" id="edit-sponsor-form">
                    <div class="form-group">
                        <label>Sponsor naam *</label>
                        <input type="text" name="name" value="${data.name}" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Type *</label>
                            <select name="type" required>
                                <option value="gold" ${data.type === 'gold' ? 'selected' : ''}>Hoofdsponsor (Goud)</option>
                                <option value="regular" ${data.type === 'regular' ? 'selected' : ''}>Reguliere sponsor</option>
                                <option value="local" ${data.type === 'local' ? 'selected' : ''}>Lokale partner</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Website</label>
                            <input type="url" name="website" value="${data.website || ''}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Logo URL *</label>
                        <input type="text" name="logo" value="${data.logo}" required>
                    </div>
                    <button type="submit" class="btn btn--accent">Opslaan</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
        trapFocus(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        document.getElementById('edit-sponsor-form').onsubmit = async (e) => {
            e.preventDefault();
            const form = e.target;
            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Opslaan...';
            btn.disabled = true;

            const fd = new FormData(form);
            try {
                const { error } = await supabaseClient.from('sponsors').update({
                    name: fd.get('name'),
                    type: fd.get('type'),
                    website: fd.get('website') || '',
                    logo: fd.get('logo')
                }).eq('id', id);
                if (error) throw error;
                showNotification('✓ Sponsor bijgewerkt!', 'success');
                modal.remove();
                loadSponsorsList();
            } catch (error) {
                showNotification('❌ ' + error.message, 'error');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        };
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
};

document.getElementById('year').textContent = new Date().getFullYear();

// Focus Game Form Handler
document.getElementById('focusgame-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    
    try {
        // Import de functie
        const { createFocusGame } = await import('./js/live-commentary-service.js');
        
        const result = await createFocusGame({
            home: fd.get('home'),
            away: fd.get('away'),
            date: fd.get('datetime'),
            location: fd.get('location')
        });
        
        if (result.success) {
            showNotification('✅ Focus Game aangemaakt! Game ID: ' + result.data.id, 'success');
            e.target.reset();
            
            // Toon links
            alert(`
✅ Focus Game Aangemaakt!

📺 Publieke viewer:
${window.location.origin}/live.html?game=${result.data.id}

🎮 Scorer panel:
${window.location.origin}/live-scorer.html?game=${result.data.id}

Kopieer deze links!
            `);
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showNotification('❌ ' + error.message, 'error');
    }
});

// Load Focus Games List
async function loadFocusGamesList() {
    const { getAllFocusGames, startLiveGame, endLiveGame, deleteFocusGame } = await import('./js/live-commentary-service.js');
    
    const container = document.getElementById('focusgames-list');
    const result = await getAllFocusGames();
    
    if (!result.success) {
        container.innerHTML = '<div class="error-state">Fout bij laden</div>';
        return;
    }
    
    const games = result.data;
    
    if (games.length === 0) {
        container.innerHTML = '<div class="empty-state">Nog geen focus games</div>';
        return;
    }
    
    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Wedstrijd</th>
                    <th>Datum</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Acties</th>
                </tr>
            </thead>
            <tbody>
                ${games.map(game => `
                    <tr>
                        <td>
                            <strong>${game.home_team}</strong> vs ${game.away_team}<br>
                            <small style="color: #666;">📍 ${game.location || 'Onbekend'}</small>
                        </td>
                        <td>${new Date(game.scheduled_time).toLocaleString('nl-NL')}</td>
                        <td>
                            ${game.live 
                                ? '<span class="status-badge" style="background: #ef4444;">🔴 LIVE</span>' 
                                : game.ended_at 
                                ? '<span class="status-badge" style="background: #6b7280;">Afgelopen</span>'
                                : '<span class="status-badge" style="background: #f59e0b;">Gepland</span>'
                            }
                        </td>
                        <td><strong>${game.home_score} - ${game.away_score}</strong></td>
                        <td>
                            ${!game.live && !game.ended_at ? `
                                <button class="action-btn" style="background: #10b981; color: white;" onclick="startGame('${game.id}')">▶️ Start</button>
                            ` : ''}
                            ${game.live ? `
                                <button class="action-btn" style="background: #ef4444; color: white;" onclick="stopGame('${game.id}')">⏸️ Stop</button>
                            ` : ''}
                            <button class="action-btn" onclick="openScorer('${game.id}')">🎮 Scorer</button>
                            <button class="action-btn" onclick="openViewer('${game.id}')">📺 Viewer</button>
                            <button class="action-btn btn-delete" onclick="deleteGame('${game.id}')">🗑️</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Helper functions
window.startGame = async function(gameId) {
    const { startLiveGame } = await import('./js/live-commentary-service.js');
    const result = await startLiveGame(gameId);
    if (result.success) {
        showNotification('✅ Game gestart!', 'success');
        loadFocusGamesList();
    } else {
        showNotification('❌ ' + result.error, 'error');
    }
};

window.stopGame = async function(gameId) {
    const { endLiveGame } = await import('./js/live-commentary-service.js');
    const result = await endLiveGame(gameId);
    if (result.success) {
        showNotification('✅ Game gestopt!', 'success');
        loadFocusGamesList();
    } else {
        showNotification('❌ ' + result.error, 'error');
    }
};

window.openScorer = function(gameId) {
    window.open(`/live-scorer.html?game=${gameId}`, '_blank');
};

window.openViewer = function(gameId) {
    window.open(`/live.html?game=${gameId}`, '_blank');
};

window.deleteGame = async function(gameId) {
    if (!confirm('Weet je zeker dat je deze focus game wilt verwijderen?')) return;
    
    const { deleteFocusGame } = await import('./js/live-commentary-service.js');
    const result = await deleteFocusGame(gameId);
    if (result.success) {
        showNotification('✅ Game verwijderd!', 'success');
        loadFocusGamesList();
    } else {
        showNotification('❌ ' + result.error, 'error');
    }
};