import { getAllTeams } from './supabase-service.js';

document.addEventListener('DOMContentLoaded', async () => {
    loadBoard();
    await loadCoaches();
});

function loadBoard() {
    const container = document.getElementById('board-grid');
    if (!container) return;

    // Static board members for now - easy to edit in code or move to DB later
    const boardMembers = [
        { role: 'Voorzitter', name: 'Vacant', email: 'voorzitter@risnestars.nl' },
        { role: 'Secretaris', name: 'Vacant', email: 'secretaris@risnestars.nl' },
        { role: 'Penningmeester', name: 'Vacant', email: 'penningmeester@risnestars.nl' },
        { role: 'Wedstrijdsecretaris', name: 'Vacant', email: 'wedstrijdsecretaris@risnestars.nl' },
        { role: 'Technische Commissie', name: 'Vacant', email: 'tc@risnestars.nl' }
    ];

    container.innerHTML = boardMembers.map(member => `
        <div class="value-card" style="text-align: left; padding: 24px;">
            <h3 style="font-size: 1.2rem; margin-bottom: 8px;">${member.role}</h3>
            <p style="font-size: 1.1rem; font-weight: 600; color: var(--blue-900); margin-bottom: 8px;">${member.name}</p>
            <a href="mailto:${member.email}" class="btn btn--link" style="padding: 0; font-size: 0.9rem;">📧 ${member.email}</a>
        </div>
    `).join('');
}

async function loadCoaches() {
    const container = document.getElementById('coaches-grid');
    if (!container) return;

    try {
        container.innerHTML = '<div class="loading-spinner">Laden...</div>';

        const teams = await getAllTeams();

        // Filter teams that have a coach assigned
        const teamsWithCoaches = teams.filter(team => team.coach && team.coach.trim() !== '');

        if (teamsWithCoaches.length === 0) {
            container.innerHTML = '<p class="muted">Nog geen coaches bekend.</p>';
            return;
        }

        container.innerHTML = teamsWithCoaches.map(team => `
            <div class="team-card" style="background: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #eee;">
                <div style="padding: 20px;">
                    <h3 style="color: var(--blue-900); margin-bottom: 8px;">${team.name}</h3>
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 12px;">
                        <span style="font-size: 1.5rem;">🏀</span>
                        <div>
                            <p style="font-size: 0.9rem; color: var(--muted); margin-bottom: 2px;">Coach / Trainer</p>
                            <p style="font-weight: 600; color: var(--blue-900);">${team.coach}</p>
                        </div>
                    </div>
                    ${team.training ? `
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 12px;">
                        <span style="font-size: 1.5rem;">⏱️</span>
                        <div>
                            <p style="font-size: 0.9rem; color: var(--muted); margin-bottom: 2px;">Trainingstijden</p>
                            <p style="font-size: 0.95rem;">${team.training}</p>
                        </div>
                    </div>
                    ` : ''}
                </div>
                <div style="background: #f9f9f9; padding: 12px 20px; border-top: 1px solid #eee;">
                    <a href="team-detail.html?id=${team.id}" class="btn btn--link" style="width: 100%; text-align: center;">Bekijk team ›</a>
                </div>
            </div>
        `).join('');

        // Apply grid styling dynamically if not in CSS
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
        container.style.gap = '24px';

    } catch (error) {
        console.error('Error loading coaches:', error);
        container.innerHTML = '<p class="error-message">Er ging iets mis bij het laden van de coaches.</p>';
    }
}
