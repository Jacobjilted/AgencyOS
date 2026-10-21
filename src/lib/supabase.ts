/**
 * Supabase Browser Client configuration for AgencyOS
 * Safe for client-side use with publishable anon key and Row Level Security (RLS).
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if valid credentials are provided (reject placeholders and empty strings)
export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.trim() !== '' &&
  supabaseAnonKey.trim() !== '' &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
      },
    })
  : null;

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  urlProvided: boolean;
  anonKeyProvided: boolean;
  urlHost?: string;
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  let urlHost: string | undefined;
  if (supabaseUrl) {
    try {
      urlHost = new URL(supabaseUrl).hostname;
    } catch {
      urlHost = 'invalid-url-format';
    }
  }

  return {
    isConfigured: isSupabaseConfigured,
    urlProvided: Boolean(supabaseUrl && !supabaseUrl.includes('your-project-id')),
    anonKeyProvided: Boolean(supabaseAnonKey && !supabaseAnonKey.includes('your-supabase-anon-key')),
    urlHost,
  };
}
