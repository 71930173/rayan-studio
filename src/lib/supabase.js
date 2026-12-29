import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        // Keep the session on this tab: refresh works, new tabs require login.
        storage: window.sessionStorage,
        persistSession: true,
        autoRefreshToken: true,
        // Admin sign-in is always through the email/password form.
        detectSessionInUrl: false,
      },
    })
  : null;
