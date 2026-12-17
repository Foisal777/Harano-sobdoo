import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/auth-server";

// Google login শেষে Supabase এখানে ফেরত পাঠায় (?code=...)।
// Code বদলে session cookie বসিয়ে profile-এ পাঠানো হয়।
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const nextRaw = url.searchParams.get("next") || "/profile";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/profile";
  const sb = await supabaseServer();
  if (sb && code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/profile?login=failed", url.origin));
}
