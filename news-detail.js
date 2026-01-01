import { getNewsById, getAllNews } from "./supabase-service.js";

document.addEventListener("DOMContentLoaded", async () => {
    // Get news ID from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const newsId = urlParams.get('id');

    console.log('🔍 Nieuws ID uit URL:', newsId);

    if (!newsId) {
        console.error('❌ Geen nieuws ID in URL');
        alert('Geen nieuwsbericht geselecteerd');
        window.location.href = 'nieuws';
        return;
    }

    try {
        // Show loading
        showLoading();

        // Fetch news detail from Supabase
        console.log('📡 Ophalen nieuws ID:', newsId);
        const newsDetail = await getNewsById(newsId);

        console.log('📰 Nieuws data:', newsDetail);

        if (!newsDetail) {
            console.error('❌ Nieuwsbericht niet gevonden');
            alert('Nieuwsbericht niet gevonden');
            window.location.href = 'nieuws';
            return;
        }

        // Populate the page
        const categoryEl = document.querySelector('.news-category');
        const titleEl = document.querySelector('.news-title');
        const dateEl = document.querySelector('.news-date');
        const authorEl = document.querySelector('.news-author');
        const heroImageEl = document.querySelector('.news-hero-image');
        const leadTextEl = document.querySelector('.lead-text');
        const articleBodyEl = document.querySelector('.article-body');

        if (categoryEl) categoryEl.textContent = newsDetail.category || 'Nieuws';
        if (titleEl) titleEl.textContent = newsDetail.title;
        if (dateEl) dateEl.textContent = "📅 " + formatDate(newsDetail.date);
        if (authorEl) authorEl.textContent = "✍️ " + (newsDetail.author || 'Risne Stars');

        if (heroImageEl) {
            heroImageEl.src = newsDetail.image;
            heroImageEl.alt = newsDetail.title;
            heroImageEl.onerror = function () {
                console.warn('⚠️ Afbeelding niet gevonden:', newsDetail.image);
                this.src = 'img/hero.jpg'; // Fallback image
            };
        }

        if (leadTextEl) leadTextEl.textContent = newsDetail.excerpt;
        if (articleBodyEl) articleBodyEl.innerHTML = newsDetail.content || '';

        // Update page title
        document.title = `${newsDetail.title} - Risne Stars`;

        // Load related news
        console.log('📡 Ophalen gerelateerd nieuws...');
        const allNews = await getAllNews();
        const relatedNews = allNews.filter(n => n.id != newsId).slice(0, 3);

        console.log('📰 Gerelateerd nieuws:', relatedNews.length, 'items');

        const relatedGrid = document.getElementById('related-news');

        if (relatedGrid && relatedNews.length > 0) {
            relatedGrid.innerHTML = relatedNews.map(n => `
                <a href="nieuws-detail.html?id=${n.id}" class="news-card" style="text-decoration: none; color: inherit;">
                    <img src="${n.image}" alt="${n.title}" onerror="this.src='img/hero.jpg'">
                    <div class="news-body">
                        <h4>${n.title}</h4>
                        <div class="muted" style="margin-bottom:8px">${formatDate(n.date)}</div>
                        <p>${n.excerpt}</p>
                    </div>
                </a>
            `).join("");
        } else if (relatedGrid) {
            relatedGrid.innerHTML = '<p class="muted">Geen gerelateerd nieuws gevonden.</p>';
        }

        hideLoading();
        console.log('✅ Nieuws detail geladen!');

    } catch (error) {
        console.error("❌ Error loading news detail:", error);
        hideLoading();

        // Toon foutmelding op pagina
        const container = document.querySelector('.news-detail');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px;">
                    <h2 style="color: #ef4444; margin-bottom: 16px;">⚠️ Fout bij laden</h2>
                    <p style="color: #666; margin-bottom: 24px;">Het nieuwsbericht kon niet worden geladen.</p>
                    <p style="color: #999; font-size: 14px; margin-bottom: 24px;">${error.message}</p>
                    <a href="nieuws" class="btn btn--accent">← Terug naar nieuws</a>
                </div>
            `;
        }
    }

    // Update year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// Share function
window.shareArticle = function (platform) {
    const titleEl = document.querySelector('.news-title');
    if (!titleEl) return;

    const title = titleEl.textContent;
    const url = window.location.href;

    let shareUrl = '';

    switch (platform) {
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
            break;
        case 'whatsapp':
            shareUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
            break;
        case 'email':
            shareUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
            break;
    }

    if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400');
    }
};

function formatDate(dateString) {
    const date = new Date(dateString);
    const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function showLoading() {
    const container = document.querySelector('.news-detail');
    if (container) {
        container.innerHTML = `
            <div class="loading-state" style="text-align: center; padding: 60px;">
                <div style="display: inline-block; width: 60px; height: 60px; border: 4px solid rgba(242, 194, 48, 0.3); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <p style="margin-top: 20px; color: var(--muted); font-size: 18px;">Artikel laden...</p>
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