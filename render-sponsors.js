export function renderSponsors(data, goldId, regularId, localId) {
    if (!data) return;
    const goldEl = document.getElementById(goldId);
    const regEl = document.getElementById(regularId);
    const localEl = document.getElementById(localId);

    if (goldEl && data.gold) {
        goldEl.innerHTML = data.gold.map(s => {
            const img = `<img src="${s.logo}" alt="${s.name}">`;
            return s.website
                ? `<div class="sponsor-card"><a href="${s.website}" target="_blank" rel="noopener noreferrer">${img}</a></div>`
                : `<div class="sponsor-card">${img}</div>`;
        }).join("");
    }
    if (regEl && data.regular) {
        regEl.innerHTML = data.regular.map(s => {
            const img = `<img src="${s.logo}" alt="${s.name}">`;
            return s.website
                ? `<div class="sponsor-card"><a href="${s.website}" target="_blank" rel="noopener noreferrer">${img}</a></div>`
                : `<div class="sponsor-card">${img}</div>`;
        }).join("");
    }
    if (localEl && data.local) {
        localEl.innerHTML = data.local.map(s => {
            const img = `<img src="${s.logo}" alt="${s.name}">`;
            return s.website
                ? `<div class="sponsor-card"><a href="${s.website}" target="_blank" rel="noopener noreferrer">${img}</a></div>`
                : `<div class="sponsor-card">${img}</div>`;
        }).join("");
    }
}

export function renderSponsorBanner(data, trackId) {
    if (!data) return;
    const track = document.getElementById(trackId);
    if (!track) return;

    // Combine all sponsors
    const allSponsors = [
        ...(data.gold || []),
        ...(data.regular || []),
        ...(data.local || [])
    ];

    // Shuffle array for variety
    const shuffled = allSponsors.sort(() => 0.5 - Math.random());

    // Create HTML
    const html = shuffled.map(s => {
        const img = `<img src="${s.logo}" alt="${s.name}" class="sponsor-logo-item" title="${s.name}">`;
        return s.website
            ? `<a href="${s.website}" target="_blank" rel="noopener noreferrer">${img}</a>`
            : img;
    }).join("");

    // Duplicate for seamless loop (x2)
    track.innerHTML = html + html + html;
}