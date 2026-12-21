import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.GATSBY_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.GATSBY_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

if (!isSupabaseConfigured) {
  // Without these the site still runs, but login and saved progress don't work.
  // eslint-disable-next-line no-console
  console.warn(
    'Supabase env vars are missing: SUPABASE_URL/SUPABASE_ANON_KEY. ' +
      'Login and saved progress are disabled.'
  );
}

// createClient throws on an empty URL, which would crash the whole site, so
// fall back to placeholders that simply fail any request.
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'supabase-not-configured',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
