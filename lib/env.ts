// Env value যাচাই — placeholder ("your-…") কনফিগকে আসল কনফিগ ধরা হয় না,
// ফলে সাইলেন্টলি ভুল পাথে যাওয়ার বদলে demo/স্পষ্ট আচরণ থাকে। Client+server দুটোতেই ব্যবহারযোগ্য।
export function isRealValue(v?: string): boolean {
  return Boolean(v && v.trim() && !/your-|example\.com|placeholder|change-this/i.test(v));
}

export const supabasePublicConfigured =
  isRealValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  isRealValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
