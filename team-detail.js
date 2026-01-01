import { getTeamById } from "./supabase-service.js";

document.addEventListener("DOMContentLoaded", async () => {
    // Get team ID from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const teamId = urlParams.get('id');

    console.log('🔍 Team ID uit URL:', teamId);

    if (!teamId) {
        console.error('❌ Geen team ID in URL');
        alert('Geen team geselecteerd');
        window.location.href = 'teams';
        return;
    }

    try {
        // Show loading
        showLoading();

        // Fetch team detail from Supabase
        console.log('📡 Ophalen team ID:', teamId);
        const teamDetail = await getTeamById(teamId);

        console.log('🏀 Team data:', teamDetail);

        if (!teamDetail) {
            console.error('❌ Team niet gevonden');
            alert('Team niet gevonden');
            window.location.href = 'teams';
            return;
        }

        // Populate team header
        const nameEl = document.querySelector('.team-name');
        const imageEl = document.querySelector('.team-detail-image');
        const coachEl = document.querySelector('.team-coach');
        const competitionEl = document.querySelector('.team-competition');
        const trainingEl = document.querySelector('.team-training');
        const playersEl = document.querySelector('.team-players');

        if (nameEl) nameEl.textContent = teamDetail.name;

        if (imageEl) {
            imageEl.src = teamDetail.image;
            imageEl.alt = teamDetail.name;
            imageEl.onerror = function () {
                console.warn('⚠️ Afbeelding niet gevonden:', teamDetail.image);
                this.src = 'img/hero.jpg'; // Fallback
            };
        }

        if (coachEl) coachEl.textContent = teamDetail.coach || '-';
        if (competitionEl) competitionEl.textContent = teamDetail.competition || '-';
        if (trainingEl) trainingEl.textContent = teamDetail.training || '-';
        if (playersEl) playersEl.textContent = teamDetail.player_count || '-';

        // Update page title
        document.title = `${teamDetail.name} - Risne Stars`;

        // Populate stats
        if (teamDetail.stats) {
            const stats = typeof teamDetail.stats === 'string'
                ? JSON.parse(teamDetail.stats)
                : teamDetail.stats;

            const winsEl = document.querySelector('.team-stat-wins');
            const lossesEl = document.querySelector('.team-stat-losses');
            const pointsEl = document.querySelector('.team-stat-points');
            const positionEl = document.querySelector('.team-stat-position');

            if (winsEl) winsEl.textContent = stats.wins || 0;
            if (lossesEl) lossesEl.textContent = stats.losses || 0;
            if (pointsEl) pointsEl.textContent = stats.avgPoints || 0;
            if (positionEl) positionEl.textContent = stats.position || '-';
        }

        // Populate description
        const descriptionEl = document.querySelector('.team-description');
        if (descriptionEl) {
            descriptionEl.textContent = teamDetail.description || 'Geen beschrijving beschikbaar.';
        }

        // Populate recent matches
        const recentMatchesEl = document.getElementById('recent-matches');
        if (recentMatchesEl) {
            const matches = teamDetail.recent_matches
                ? (typeof teamDetail.recent_matches === 'string'
                    ? JSON.parse(teamDetail.recent_matches)
                    : teamDetail.recent_matches)
                : [];

            if (matches.length > 0) {
                recentMatchesEl.innerHTML = matches.map(m => `
                    <div class="match-item" style="display: flex; justify-content: space-between; padding: 16px; background: white; border-radius: 8px; margin-bottom: 12px; border: 2px solid rgba(242, 194, 48, 0.2);">
                        <div class="match-home" style="flex: 1; font-weight: 600;">${m.home}</div>
                        <div class="match-score" style="font-weight: 700; color: var(--gold); padding: 0 20px;">${m.homeScore} - ${m.awayScore}</div>
                        <div class="match-away" style="flex: 1; text-align: right; font-weight: 600;">${m.away}</div>
                    </div>
                `).join("");
            } else {
                recentMatchesEl.innerHTML = '<p class="muted">Nog geen recente wedstrijden.</p>';
            }
        }

        // Populate upcoming matches
        const upcomingMatchesEl = document.getElementById('upcoming-matches');
        if (upcomingMatchesEl) {
            const matches = teamDetail.upcoming_matches
                ? (typeof teamDetail.upcoming_matches === 'string'
                    ? JSON.parse(teamDetail.upcoming_matches)
                    : teamDetail.upcoming_matches)
                : [];

            if (matches.length > 0) {
                upcomingMatchesEl.innerHTML = matches.map(m => `
                    <div class="match-item" style="display: flex; justify-content: space-between; padding: 16px; background: white; border-radius: 8px; margin-bottom: 12px; border: 2px solid rgba(242, 194, 48, 0.2);">
                        <div class="match-home" style="flex: 1; font-weight: 600;">${m.home}</div>
                        <div class="match-time" style="color: var(--muted); padding: 0 20px;">${m.time}</div>
                        <div class="match-away" style="flex: 1; text-align: right; font-weight: 600;">${m.away}</div>
                    </div>
                `).join("");
            } else {
                upcomingMatchesEl.innerHTML = '<p class="muted">Geen komende wedstrijden gepland.</p>';
            }
        }

        // Populate players
        const playersGridEl = document.getElementById('players-grid');
        if (playersGridEl) {
            const players = teamDetail.players
                ? (typeof teamDetail.players === 'string'
                    ? JSON.parse(teamDetail.players)
                    : teamDetail.players)
                : [];

            if (players.length > 0) {
                playersGridEl.innerHTML = players.map(p => `
                    <div class="player-card" style="background: white; padding: 20px; border-radius: 8px; text-align: center; border: 2px solid rgba(242, 194, 48, 0.2);">
                        <div class="player-number" style="font-size: 32px; font-weight: 700; color: var(--gold);">#${p.number}</div>
                        <div class="player-name" style="font-weight: 600; margin: 8px 0;">${p.name}</div>
                        <div class="player-position" style="color: var(--muted); font-size: 14px;">${p.position}</div>
                    </div>
                `).join("");
            } else {
                playersGridEl.innerHTML = '<p class="muted">Spelersinformatie nog niet beschikbaar.</p>';
            }
        }

        hideLoading();
        console.log('✅ Team detail geladen!');

    } catch (error) {
        console.error("❌ Error loading team detail:", error);
        hideLoading();

        // Toon foutmelding op pagina
        const container = document.querySelector('.team-detail');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px;">
                    <h2 style="color: #ef4444; margin-bottom: 16px;">⚠️ Fout bij laden</h2>
                    <p style="color: #666; margin-bottom: 24px;">De team informatie kon niet worden geladen.</p>
                    <p style="color: #999; font-size: 14px; margin-bottom: 24px;">${error.message}</p>
                    <a href="teams" class="btn btn--accent">← Terug naar teams</a>
                </div>
            `;
        }
    }

    // Update year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});

function showLoading() {
    const container = document.querySelector('.team-detail');
    if (container) {
        container.innerHTML = `
            <div class="loading-state" style="text-align: center; padding: 60px;">
                <div style="display: inline-block; width: 60px; height: 60px; border: 4px solid rgba(242, 194, 48, 0.3); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <p style="margin-top: 20px; color: var(--muted); font-size: 18px;">Team laden...</p>
            </div>
        `;
    }

    // Add spinner animation
    if (!document.getElementById('spinner-style')) {
        const style = document.createElement('style');
        style.id = 'spinner-style';
        style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
        document.head.appendChild(style);
    }
}

function hideLoading() {
    const loader = document.querySelector('.loading-state');
    if (loader) loader.remove();
}