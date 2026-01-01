export function renderNews(data, containerId, limit = 6) {
    const el = document.getElementById(containerId);
    if (!el || !data) return;

    el.innerHTML = data.slice(0, limit).map(n => `
    <a href="news-detail.html?id=${n.id}" class="news-card" style="text-decoration: none; color: inherit;">
      <img src="${n.image}" alt="${n.title}">
      <div class="news-body">
        <h4>${n.title}</h4>
        <div class="muted" style="margin-bottom:8px">${n.date}</div>
        <p>${n.excerpt}</p>
      </div>
    </a>
  `).join("");
}