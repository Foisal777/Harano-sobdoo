import { createClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

// Supabase env আছে কিনা — না থাকলে app demo mode-এ চলে, Google login
// বাটন পরিষ্কার বাংলায় বলে দেয় Supabase connect করলে চালু হবে।
export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Browser client (Google OAuth + profile/leaderboard পড়া/লেখা, RLS দিয়ে সুরক্ষিত)
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

// Server-only admin client (service_role — কখনো browser-এ যাবে না)
// Placeholder value (যেমন `your-…`) থাকলেও null — ভুল কনফিগে সাইলেন্ট ব্যর্থতা বন্ধ।
const real = (v?: string) => Boolean(v && v.trim() && !/your-|example\.com|placeholder|change-this/i.test(v));
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!real(url) || !real(key)) return null;
  return createClient(url!, key!, { auth: { persistSession: false } });
}

// Service key না থাকলে anon key দিয়ে server-side client — RLS-এর
// recordings_anon_insert_pending পলিসি দিয়ে pending insert হয়।
export function supabaseAnonServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!real(url) || !real(key)) return null;
  return createClient(url!, key!, { auth: { persistSession: false } });
}
