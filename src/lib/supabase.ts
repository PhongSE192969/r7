import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

export const isSupabaseEnabled = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseEnabled
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const HOST_PIN_KEY = 'mln131_host_pin';

export function getStoredHostPin(): string {
  try {
    return window.sessionStorage.getItem(HOST_PIN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredHostPin(pin: string): void {
  try {
    window.sessionStorage.setItem(HOST_PIN_KEY, pin);
  } catch {
    // ignore
  }
}

export async function verifyHostPin(pin: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('verify_host_pin', { p_pin: pin });
  if (error) return false;
  return Boolean(data);
}
