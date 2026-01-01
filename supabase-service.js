import { supabase } from './supabase-config.js';

// ===== NIEUWS FUNCTIES =====

export async function getAllNews() {
    try {
        const { data, error } = await supabase
            .from('news')
            .select('*')
            .order('date', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching news:", error);
        return [];
    }
}

export async function getNewsById(id) {
    try {
        const { data, error } = await supabase
            .from('news')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Error fetching news:", error);
        return null;
    }
}

export async function addNews(newsData) {
    try {
        // Input validatie
        if (!newsData.title || newsData.title.length > 200) {
            return { success: false, error: 'Titel is verplicht en maximaal 200 tekens' };
        }

        if (!newsData.excerpt || newsData.excerpt.length > 500) {
            return { success: false, error: 'Samenvatting is verplicht en maximaal 500 tekens' };
        }

        // Sanitize HTML
        const sanitizedContent = newsData.content
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/on\w+="[^"]*"/gi, '');

        const { data, error } = await supabase
            .from('news')
            .insert([{
                title: newsData.title.trim(),
                date: newsData.date,
                excerpt: newsData.excerpt.trim(),
                content: sanitizedContent,
                image: newsData.image,
                author: newsData.author?.trim() || 'Risne Stars',
                category: newsData.category || 'Algemeen'
            }])
            .select()
            .single();

        if (error) throw error;
        return { success: true, id: data.id };
    } catch (error) {
        console.error("Error adding news:", error);
        return { success: false, error: error.message };
    }
}

export async function updateNews(id, newsData) {
    try {
        const { error } = await supabase
            .from('news')
            .update(newsData)
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error updating news:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteNews(id) {
    try {
        const { error } = await supabase
            .from('news')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error deleting news:", error);
        return { success: false, error: error.message };
    }
}

// ===== TEAMS FUNCTIES =====

export async function getAllTeams() {
    try {
        const { data, error } = await supabase
            .from('teams')
            .select('*')
            .order('name');

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching teams:", error);
        return [];
    }
}

export async function getTeamById(id) {
    try {
        const { data, error } = await supabase
            .from('teams')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Error fetching team:", error);
        return null;
    }
}

export async function addTeam(teamData) {
    try {
        const { data, error } = await supabase
            .from('teams')
            .insert([teamData])
            .select()
            .single();

        if (error) throw error;
        return { success: true, id: data.id };
    } catch (error) {
        console.error("Error adding team:", error);
        return { success: false, error: error.message };
    }
}

export async function updateTeam(id, teamData) {
    try {
        const { error } = await supabase
            .from('teams')
            .update(teamData)
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error updating team:", error);
        return { success: false, error: error.message };
    }
}

// ===== WEDSTRIJDEN FUNCTIES =====

export async function getAllMatches() {
    try {
        const { data, error } = await supabase
            .from('matches')
            .select('*')
            .order('date', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching matches:", error);
        return [];
    }
}

export async function getUitslagen() {
    try {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('matches')
            .select('*')
            .lt('date', today)
            .not('home_score', 'is', null)
            .order('date', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching uitslagen:", error);
        return [];
    }
}

export async function getProgramma() {
    try {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('matches')
            .select('*')
            .gte('date', today)
            .order('date', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching programma:", error);
        return [];
    }
}

export async function addMatch(matchData) {
    try {
        const { data, error } = await supabase
            .from('matches')
            .insert([matchData])
            .select()
            .single();

        if (error) throw error;
        return { success: true, id: data.id };
    } catch (error) {
        console.error("Error adding match:", error);
        return { success: false, error: error.message };
    }
}

export async function updateMatch(id, matchData) {
    try {
        const { error } = await supabase
            .from('matches')
            .update(matchData)
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error updating match:", error);
        return { success: false, error: error.message };
    }
}

// ===== SPONSORS FUNCTIES =====

export async function getAllSponsors() {
    try {
        const { data, error } = await supabase
            .from('sponsors')
            .select('*')
            .order('name');

        if (error) throw error;

        // Groepeer per type
        const sponsors = { gold: [], regular: [], local: [] };
        data.forEach(sponsor => {
            if (sponsor.type === 'gold') sponsors.gold.push(sponsor);
            else if (sponsor.type === 'regular') sponsors.regular.push(sponsor);
            else if (sponsor.type === 'local') sponsors.local.push(sponsor);
        });

        return sponsors;
    } catch (error) {
        console.error("Error fetching sponsors:", error);
        return { gold: [], regular: [], local: [] };
    }
}

export async function addSponsor(sponsorData) {
    try {
        const { data, error } = await supabase
            .from('sponsors')
            .insert([sponsorData])
            .select()
            .single();

        if (error) throw error;
        return { success: true, id: data.id };
    } catch (error) {
        console.error("Error adding sponsor:", error);
        return { success: false, error: error.message };
    }
}

// ===== AFBEELDINGEN UPLOADEN =====

export async function uploadImage(file, folder = 'images') {
    try {
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
        const filepath = `${folder}/${filename}`;

        const { data, error } = await supabase.storage
            .from('images')
            .upload(filepath, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('images')
            .getPublicUrl(filepath);

        return { success: true, url: publicUrl };
    } catch (error) {
        console.error("Error uploading image:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteImage(imageUrl) {
    try {
        // Extract filepath from URL
        const filepath = imageUrl.split('/images/')[1];

        const { error } = await supabase.storage
            .from('images')
            .remove([filepath]);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error deleting image:", error);
        return { success: false, error: error.message };
    }
}

// ===== LID WORDEN FORMULIER =====

export async function submitMemberForm(formData) {
    try {
        // Input validatie
        if (!formData.voornaam || formData.voornaam.length > 50) {
            return { success: false, error: 'Voornaam is verplicht en maximaal 50 tekens' };
        }

        if (!formData.achternaam || formData.achternaam.length > 50) {
            return { success: false, error: 'Achternaam is verplicht en maximaal 50 tekens' };
        }

        if (!formData.email || !isValidEmail(formData.email)) {
            return { success: false, error: 'Ongeldig e-mailadres' };
        }

        // Sanitize inputs
        const sanitizedData = {
            voornaam: sanitizeInput(formData.voornaam),
            achternaam: sanitizeInput(formData.achternaam),
            initialen: sanitizeInput(formData.initialen || ''),
            geslacht: sanitizeInput(formData.geslacht || ''),
            geboortedatum: formData.geboortedatum || null,

            straat: sanitizeInput(formData.straat || ''),
            huisnummer: sanitizeInput(formData.huisnummer || ''),
            postcode: sanitizeInput(formData.postcode || ''),
            woonplaats: sanitizeInput(formData.woonplaats || ''),

            email: formData.email.toLowerCase().trim(),
            mobiel: sanitizeInput(formData.mobiel || ''),
            telefoon: sanitizeInput(formData.telefoon || ''),

            iban: sanitizeInput(formData.iban || ''),
            rekeninghouder: sanitizeInput(formData.rekeninghouder || ''),

            ervaring: sanitizeInput(formData.ervaring || ''),
            opmerking: sanitizeInput(formData.opmerking || ''),

            status: 'pending'
        };

        const { error } = await supabase
            .from('member_requests')
            .insert([sanitizedData]);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error submitting form:", error);
        return { success: false, error: error.message };
    }
}

export async function updateMemberStatus(id, status) {
    try {
        const { error } = await supabase
            .from('member_requests')
            .update({ status })
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error updating member status:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteMemberRequest(id) {
    try {
        const { error } = await supabase
            .from('member_requests')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error deleting member request:", error);
        return { success: false, error: error.message };
    }
}

// ===== CONTACT FORMULIER =====

export async function submitContactForm(formData) {
    try {
        // Input validatie
        if (!formData.voornaam || formData.voornaam.length > 50) {
            return { success: false, error: 'Voornaam is verplicht en maximaal 50 tekens' };
        }

        if (!formData.achternaam || formData.achternaam.length > 50) {
            return { success: false, error: 'Achternaam is verplicht en maximaal 50 tekens' };
        }

        if (!formData.email || !isValidEmail(formData.email)) {
            return { success: false, error: 'Ongeldig e-mailadres' };
        }

        if (!formData.onderwerp || formData.onderwerp === '') {
            return { success: false, error: 'Onderwerp is verplicht' };
        }

        if (!formData.bericht || formData.bericht.length < 10) {
            return { success: false, error: 'Bericht moet minimaal 10 tekens bevatten' };
        }

        if (formData.bericht.length > 2000) {
            return { success: false, error: 'Bericht mag maximaal 2000 tekens bevatten' };
        }

        // Sanitize inputs
        const sanitizedData = {
            voornaam: sanitizeInput(formData.voornaam),
            achternaam: sanitizeInput(formData.achternaam),
            email: formData.email.toLowerCase().trim(),
            telefoon: sanitizeInput(formData.telefoon || ''),
            onderwerp: sanitizeInput(formData.onderwerp),
            bericht: sanitizeInput(formData.bericht),
            status: 'unread',
            created_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('contact_submissions')
            .insert([sanitizedData])
            .select()
            .single();

        if (error) {
            console.error("Supabase error details:", error);
            throw error;
        }
        return { success: true, id: data.id };
    } catch (error) {
        console.error("Error submitting contact form:", error);

        // Provide more helpful error messages
        let errorMessage = error.message || 'Er is een onverwachte fout opgetreden.';

        if (error.code === '42501' || error.message?.includes('row-level security')) {
            errorMessage = 'Database toegang geblokkeerd. Neem contact op met de beheerder.';
        } else if (error.message?.includes('JWT')) {
            errorMessage = 'Authenticatie probleem. Ververs de pagina en probeer opnieuw.';
        }

        return { success: false, error: errorMessage };
    }
}

// Helper functies
function isValidEmail(email) {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
}

function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input
        .trim()
        .replace(/<[^>]*>/g, '')
        .replace(/[<>]/g, '');
}

function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

// ===== CONTACT SUBMISSIONS MANAGEMENT =====

export async function getAllContactSubmissions() {
    try {
        const { data, error } = await supabase
            .from('contact_submissions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error("Error fetching contact submissions:", error);
        return [];
    }
}

export async function getContactById(id) {
    try {
        const { data, error } = await supabase
            .from('contact_submissions')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Error fetching contact submission:", error);
        return null;
    }
}

export async function updateContactStatus(id, status) {
    try {
        const { error } = await supabase
            .from('contact_submissions')
            .update({ status })
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error updating contact status:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteContactSubmission(id) {
    try {
        const { error } = await supabase
            .from('contact_submissions')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error("Error deleting contact submission:", error);
        return { success: false, error: error.message };
    }
}