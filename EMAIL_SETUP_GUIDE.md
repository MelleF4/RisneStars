# 📧 Email versturen met Supabase & Resend

Ik heb de Edge Function aangemaakt in `supabase/functions/send-contact-email`. Volg deze stappen om het live te zetten.

## 1. Maak een Resend account
1. Ga naar [Resend.com](https://resend.com) en maak een gratis account aan.
2. Ga naar de **API Keys** pagina en kopieer je API Key.

## 2. De Edge Function deployen
Je hebt de Supabase CLI nodig op je computer. Als je die niet hebt, installeer hem dan via npm:
```bash
npm install supabase --save-dev
```

Daarna draai je deze commando's in je terminal:

1. **Inloggen bij Supabase:**
   ```bash
   npx supabase login
   ```

2. **Project koppelen:**
   (Gebruik je Project ID: `ljaohvfbajnemvowoktw`)
   ```bash
   npx supabase link --project-ref ljaohvfbajnemvowoktw
   ```

3. **API Key instellen als geheim:**
   ```bash
   npx supabase secrets set RESEND_API_KEY=jouw_api_key_hier
   ```

4. **De functie deployen:**
   ```bash
   npx supabase functions deploy send-contact-email
   ```

## 3. De Database Webhook instellen
Zodra de functie is gedeployed, moet je Supabase vertellen dat hij de functie moet aanroepen bij elk nieuw bericht:

1. Ga naar je **Supabase Dashboard** -> **Database** -> **Webhooks**.
2. Klik op **Create a new webhook**.
3. **Name**: `send_contact_email_webhook`.
4. **Table**: `contact_submissions`.
5. **Events**: Alleen `INSERT` aanvinken.
6. **Webhook Type**: Kies `Supabase Edge Function`.
7. **Edge Function**: Selecteer `send-contact-email`.
8. **HTTP Method**: `POST`.
9. Klik op **Save**.

---

### 🎉 Klaar!
Vanaf nu gaat er bij elke contact-submission:
1. Een rij de database in.
2. Een push-notificatie naar je browser (via site.js).
3. Een **echte email** naar `bestuur@risnestars.nl` via Resend.

*Tip: In de testfase van Resend kun je alleen emails sturen naar je eigen emailadres. Om naar anderen te sturen moet je je domein (risnestars.nl) verifiëren in Resend.*
