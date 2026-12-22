import { createClient } from '@supabase/supabase-js';
import type { Database } from './schema';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** Null until a Supabase project is configured; the app then stores data on this device. */
export const supabase = url && publishableKey ? createClient<Database>(url, publishableKey) : null;

export const isSupabaseConfigured = supabase !== null;

export type SupabaseConnection = NonNullable<typeof supabase>;
