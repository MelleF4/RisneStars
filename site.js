// Import Supabase services
import {
    getAllNews,
    getAllTeams,
    getAllSponsors,
    getUitslagen,
    getProgramma,
    submitMemberForm,
    submitContactForm
} from "./supabase-service.js";

import { renderTeams } from "./render-teams.js";
import { renderNews } from "./render-news.js";
import { renderSponsors, renderSponsorBanner } from "./render-sponsors.js";
import { renderProgramma } from "./render-programma.js";
import { renderUitslagen } from "./render-uitslagen.js";

document.addEventListener("DOMContentLoaded", async () => {

    // Show loading state
    showLoading();

    try {
        // Fetch data from Supabase
        const [news, teams, sponsors, uitslagen, programma] = await Promise.all([
            getAllNews(),
            getAllTeams(),
            getAllSponsors(),
            getUitslagen(),
            getProgramma()
        ]);

        // Render data
        try { renderNews(news, "news-grid", 6); } catch (e) { console.log('News grid not found'); }
        try { renderTeams(teams, "teams-grid"); } catch (e) { console.log('Teams grid not found'); }
        try { renderSponsors(sponsors, "sponsor-gold", "sponsor-grid", "sponsor-local"); } catch (e) { console.log('Sponsors not found'); }
        try { renderSponsorBanner(sponsors, "sponsor-track"); } catch (e) { console.log('Sponsor banner not found'); }
        try { renderProgramma(formatProgramma(programma), "program-body"); } catch (e) { console.log('Program not found'); }
        try { renderUitslagen(formatUitslagen(uitslagen), "match-body"); } catch (e) { console.log('Matches not found'); }

    } catch (error) {
        console.error("Error loading data:", error);
        showError("Er ging iets mis bij het laden van de gegevens. Controleer je internetverbinding.");
    } finally {
        hideLoading();
    }

    // Update year in all footers
    const yearElements = document.querySelectorAll('[id^="year"]');
    yearElements.forEach(el => {
        el.textContent = new Date().getFullYear();
    });

    // Mobile menu toggle
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");

    if (burger && nav) {
        burger.addEventListener("click", () => {
            burger.classList.toggle("active");
            nav.classList.toggle("active");
        });

        // Close menu when clicking a link
        const navLinks = nav.querySelectorAll(".nav__link");
        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                burger.classList.remove("active");
                nav.classList.remove("active");
            });
        });
    }

    // Form submission handler with Supabase
    const joinForm = document.querySelector(".join-form");
    if (joinForm) {
        joinForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Show loading
            const submitBtn = joinForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Bezig met versturen...";
            submitBtn.disabled = true;

            try {
                // Get form data
                const formData = new FormData(joinForm);
                const data = {
                    voornaam: formData.get('voornaam'),
                    achternaam: formData.get('achternaam'),
                    initialen: formData.get('initialen'),
                    geslacht: formData.get('geslacht'),
                    geboortedatum: formData.get('geboortedatum'),

                    straat: formData.get('straat'),
                    huisnummer: formData.get('huisnummer'),
                    postcode: formData.get('postcode'),
                    woonplaats: formData.get('woonplaats'),

                    email: formData.get('email'),
                    mobiel: formData.get('mobiel'),
                    telefoon: formData.get('telefoon'),

                    iban: formData.get('iban'),
                    rekeninghouder: formData.get('rekeninghouder'),

                    ervaring: formData.get('ervaring'),
                    opmerking: formData.get('opmerking')
                };

                // Validate IBAN
                if (!isValidIBAN(data.iban)) {
                    alert("Het ingevoerde IBAN nummer is ongeldig. Controleer het nummer en probeer opnieuw.");
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    return;
                }

                // Submit to Supabase
                const result = await submitMemberForm(data);

                if (result.success) {
                    // Show success message
                    const successMsg = document.createElement("div");
                    successMsg.className = "success-message";
                    successMsg.textContent = "✓ Bedankt voor je aanmelding! We nemen zo snel mogelijk contact met je op.";

                    joinForm.parentNode.insertBefore(successMsg, joinForm);
                    joinForm.reset();

                    // Remove success message after 5 seconds
                    setTimeout(() => {
                        successMsg.remove();
                    }, 5000);

                    // Scroll to success message
                    successMsg.scrollIntoView({ behavior: "smooth", block: "center" });
                } else {
                    alert("Er ging iets mis bij het versturen. Probeer het opnieuw.");
                }
            } catch (error) {
                console.error("Form submission error:", error);
                alert("Er ging iets mis bij het versturen. Probeer het opnieuw.");
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Contact form handler
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Bericht versturen...";
            submitBtn.disabled = true;

            try {
                const formData = new FormData(contactForm);
                // Schema match logic for Risne Stars contact_submissions table
                const fullName = formData.get('naam') || '';
                const nameParts = fullName.trim().split(' ');

                const data = {
                    voornaam: nameParts[0] || 'Bezoeker',
                    achternaam: nameParts.slice(1).join(' ') || '-',
                    email: formData.get('email'),
                    telefoon: formData.get('telefoon') || '',
                    onderwerp: formData.get('onderwerp') || 'Algemeen',
                    bericht: formData.get('bericht')
                };

                const result = await submitContactForm(data);

                if (result.success) {
                    alert("✓ Bedankt voor je bericht! We nemen zo snel mogelijk contact met je op.");
                    contactForm.reset();
                } else {
                    alert("Er ging iets mis: " + result.error);
                }
            } catch (error) {
                console.error("Contact form error:", error);
                alert("Er ging iets mis bij het versturen. Probeer het opnieuw.");
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Add smooth scrolling for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener("click", function (e) {
            const href = this.getAttribute("href");
            if (href !== "#" && document.querySelector(href)) {
                e.preventDefault();
                document.querySelector(href).scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    });

    // Keyboard navigation: Close mobile menu with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (burger && nav && nav.classList.contains('active')) {
                burger.classList.remove('active');
                nav.classList.remove('active');
            }
        }
    });

});

// Global error handlers
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    showError('Er ging iets mis. Probeer de pagina te verversen.');
    event.preventDefault();
});

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    // Don't show error for script loading failures (common with ad blockers)
    if (!event.message.includes('script')) {
        showError('Er is een fout opgetreden. Ververs de pagina.');
    }
});

// Format functions voor uitslagen en programma
function formatUitslagen(matches) {
    // Groepeer per datum
    const grouped = {};
    matches.forEach(match => {
        const dateStr = formatDate(match.date);
        if (!grouped[dateStr]) {
            grouped[dateStr] = [];
        }
        grouped[dateStr].push({
            home: match.home,
            away: match.away,
            homeScore: match.home_score,
            awayScore: match.away_score,
            location: match.location
        });
    });

    // Convert to array format
    return Object.keys(grouped).map(date => ({
        date: date,
        matches: grouped[date]
    }));
}

function formatProgramma(matches) {
    // Groepeer per datum
    const grouped = {};
    matches.forEach(match => {
        const dateStr = formatDate(match.date);
        if (!grouped[dateStr]) {
            grouped[dateStr] = [];
        }
        grouped[dateStr].push({
            time: match.time || '',
            home: match.home,
            away: match.away,
            location: match.location
        });
    });

    // Convert to array format
    return Object.keys(grouped).map(date => ({
        date: date,
        matches: grouped[date]
    }));
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const days = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
    const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

    return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}

function showLoading() {
    const loaders = document.querySelectorAll('[id$="-grid"], [id$="-body"]');
    loaders.forEach(el => {
        if (el) {
            el.innerHTML = `
                <div class="loading-state" style="text-align: center; padding: 40px;">
                    <div style="display: inline-block; width: 50px; height: 50px; border: 4px solid rgba(242, 194, 48, 0.3); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite;"></div>
                    <p style="margin-top: 16px; color: var(--muted);">Gegevens laden...</p>
                </div>
            `;
        }
    });

    // Add spinner animation if not exists
    if (!document.getElementById('spinner-style')) {
        const style = document.createElement('style');
        style.id = 'spinner-style';
        style.textContent = `
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
}

function hideLoading() {
    const loaders = document.querySelectorAll('.loading-state');
    loaders.forEach(el => el.remove());
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(239, 68, 68, 0.3);
        z-index: 1000;
        animation: slideInUp 0.5s ease;
    `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// IBAN Validation (Modulo-97)
function isValidIBAN(iban) {
    if (!iban) return false;

    // Remove spaces and uppercase
    const cleanIBAN = iban.replace(/\s/g, '').toUpperCase();

    // Check regex (NL specific: NLxxBANK0123456789, generally 18 chars)
    // Basic check length for NL is 18
    if (cleanIBAN.length < 15 || cleanIBAN.length > 34) return false;

    // Move first 4 chars to end
    const rearrange = cleanIBAN.slice(4) + cleanIBAN.slice(0, 4);

    // Replace letters with numbers (A=10, B=11, ..., Z=35)
    const numeric = rearrange.replace(/[A-Z]/g, char => char.charCodeAt(0) - 55);

    // Modulo 97 check (using BigInt for safety with large string)
    try {
        const remainder = BigInt(numeric) % 97n;
        return remainder === 1n;
    } catch (e) {
        return true; // Fallback
    }
}

// Toggle IBAN Visibility
window.toggleIbanVisibility = function () {
    const input = document.getElementById('iban-input');
    const btn = document.querySelector('.btn-toggle-visibility');

    if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈'; // Eye closed/slash
        btn.setAttribute('aria-label', 'Verberg IBAN');
    } else {
        input.type = 'password';
        btn.textContent = '👁️'; // Eye open
        btn.setAttribute('aria-label', 'Toon IBAN');
    }
};