import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://ljaohvfbajnemvowoktw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqYW9odmZiYWpuZW12b3dva3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2ODQzNDcsImV4cCI6MjA4MTI2MDM0N30.wHZwiG9jDorcyhkExacQKb36OOsVWPYN9_FhEYIIzmg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);