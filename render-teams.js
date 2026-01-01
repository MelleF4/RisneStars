export function renderTeams(data, containerId) {
    const el = document.getElementById(containerId);
    if (!el || !data) return;

    el.innerHTML = data.map((t) => `
    <a href="team-detail.html?id=${t.id}" class="team-card" style="text-decoration: none; color: inherit;">
      <img class="team-thumb" src="${t.image}" alt="${t.name}">
      <div class="team-meta">
        <h4>${t.name}</h4>
        <p class="muted">${t.coach ? t.coach : 'Bekijk team →'}</p>
      </div>
    </a>
  `).join("");
}