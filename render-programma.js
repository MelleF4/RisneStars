export function renderProgramma(data, containerId) {
    const el = document.getElementById(containerId);
    if (!el || !data) return;

    const html = data.map(day => {
        const header = `<div class="match-day-header">${day.date}</div>`;
        const matches = day.matches.map(m => {
            const isHomeRisne = m.home.toLowerCase().includes("risne");
            const isAwayRisne = m.away.toLowerCase().includes("risne");

            return `
                <div class="match-card">
                    <div class="match-team match-team--home ${isHomeRisne ? 'risne-stars' : ''}">${m.home}</div>
                    <div class="match-score-area">
                        <div class="match-time-pill">${m.time || 'TBD'}</div>
                    </div>
                    <div class="match-team match-team--away ${isAwayRisne ? 'risne-stars' : ''}">${m.away}</div>
                    <div class="match-location">📍 ${m.location || 'Locatie onbekend'}</div>
                </div>
            `;
        }).join("");

        return `
            <div class="match-day">
                ${header}
                <div class="match-list">${matches}</div>
            </div>
        `;
    }).join("");

    el.innerHTML = html;
}
