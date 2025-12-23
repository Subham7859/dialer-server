import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials missing. The app will not function without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY env variables.');
}

// Strictly using provided keys
export const supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder'
);

// Helper to check if everything is wired
export const isSupabaseConfigured = !!(supabaseUrl && supabaseUrl !== 'your_supabase_url');
