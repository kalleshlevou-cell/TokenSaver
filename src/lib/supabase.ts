import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Lazily initialised so the module can be imported at build time without
// requiring env vars to be present (they are only needed at runtime).
let _supabase: SupabaseClient | null = null;

// Client-side (anon key, safe to expose)
export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
    }
    _supabase = createClient(url, key);
  }
  return _supabase;
}

// Keep a named export that matches existing call sites in report-store.ts
export const supabase = {
  from: (...args: Parameters<SupabaseClient['from']>) => getSupabase().from(...args),
};

// Server-side only — falls back to anon key if service role key is not set
export function getServiceSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Prefer service role key; fall back to anon key so the app works
  // even when only the anon key is configured.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing Supabase URL or key');
  }
  return createClient(url, key);
}
