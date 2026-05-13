import { createClient } from "@supabase/supabase-js";

const env = import.meta.env;

const supabaseUrl = (
  env.VITE_SUPABASE_URL ||
  env.NEXT_PUBLIC_SUPABASE_URL ||
  ""
).trim();

const supabaseAnonKey = (
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ""
).trim();

export function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

if (!hasSupabaseConfig()) {
  console.warn(
    "Campanas Supabase setup is incomplete. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local. If you copied the Supabase Next.js quickstart, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are also supported."
  );
}

export const supabase = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabaseAnonKey || "missing-supabase-publishable-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

export function requireSupabaseConfig() {
  if (!hasSupabaseConfig()) {
    throw new Error(
      "Supabase is not configured yet. Create .env.local and set VITE_SUPABASE_URL plus VITE_SUPABASE_ANON_KEY. Your copied NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY values are valid only if vite.config enables NEXT_PUBLIC_ envPrefix."
    );
  }
}
