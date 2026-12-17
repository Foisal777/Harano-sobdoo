"use client";
// Google sign-in (Supabase Auth) — শুধু leaderboard/profile-এ নাম save
// করার জন্য। Login ছাড়াও সবাই সব দেখতে/শুনতে/করতে পারবে, শুধু save হবে না।
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import { toast } from "@/components/ui";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  signInWithGoogle: (next?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}
const Ctx = createContext<AuthState>({
  user: null, profile: null, loading: true, configured: supabaseConfigured,
  signInWithGoogle: async () => {}, signOut: async () => {}, refreshProfile: async () => {},
});
export const useAuth = () => useContext(Ctx);

export const GOOGLE_DEMO_MSG =
  "Google login এখনো চালু হয়নি — Supabase connect করে Google provider চালু করলেই এটা কাজ করবে (README-তে ধাপে ধাপে দেওয়া আছে)। ততক্ষণ login ছাড়াই সব দেখতে/শুনতে পারবেন, শুধু নামটা leaderboard-এ save হবে না।";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const sb = useMemo(() => supabaseBrowser(), []);

  const loadProfile = useCallback(async (u: User | null) => {
    if (!sb || !u) { setProfile(null); return; }
    const { data } = await sb.from("profiles")
      .select("id,email,display_name,avatar_url,district_slug,bio,points,game_best,role")
      .eq("id", u.id).maybeSingle();
    if (data) setProfile(data as Profile);
    else setProfile({
      id: u.id, email: u.email ?? "",
      display_name: (u.user_metadata?.full_name as string) || (u.user_metadata?.name as string) || null,
      avatar_url: (u.user_metadata?.avatar_url as string) || null,
      district_slug: null, bio: null, points: 0, game_best: 0, role: "user",
    });
  }, [sb]);

  useEffect(() => {
    if (!sb) { setLoading(false); return; }
    let alive = true;
    sb.auth.getUser().then(async ({ data }) => {
      if (!alive) return;
      setUser(data.user ?? null);
      await loadProfile(data.user ?? null);
      if (alive) setLoading(false);
    }).catch(() => { if (alive) setLoading(false); });
    const { data: sub } = sb.auth.onAuthStateChange(async (_e, session) => {
      setUser(session?.user ?? null);
      await loadProfile(session?.user ?? null);
      setLoading(false);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [sb, loadProfile]);

  const signInWithGoogle = useCallback(async (next = "/profile") => {
    if (!sb) { toast(GOOGLE_DEMO_MSG); return; }
    const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) toast("Google login শুরু করা যায়নি — Supabase-এ Google provider চালু আছে কিনা দেখুন (README)।");
  }, [sb]);

  const signOut = useCallback(async () => {
    await sb?.auth.signOut().catch(() => {});
    setUser(null); setProfile(null);
    toast("লগআউট হয়েছে — login ছাড়াও সব দেখতে পারবেন।");
  }, [sb]);

  const refreshProfile = useCallback(async () => { await loadProfile(user); }, [loadProfile, user]);

  return <Ctx.Provider value={{ user, profile, loading, configured: supabaseConfigured, signInWithGoogle, signOut, refreshProfile }}>
    {children}
  </Ctx.Provider>;
}

// Google "G" বাটন — header/profile/leaderboard সব জায়গায় একই
export function GoogleButton({ next = "/profile", label = "Google দিয়ে লগইন করুন" }: { next?: string; label?: string }) {
  const { signInWithGoogle, configured } = useAuth();
  return <button type="button" className="btn" onClick={() => signInWithGoogle(next)}
    aria-label={label} title={configured ? label : GOOGLE_DEMO_MSG}>
    <span aria-hidden style={{ background: "#fff", color: "#1a1a2e", borderRadius: "50%", width: 24, height: 24, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>G</span>
    {label}
  </button>;
}

export function Avatar({ profile, size = 40 }: { profile: Pick<Profile, "display_name" | "avatar_url"> | null; size?: number }) {
  const name = profile?.display_name?.trim() || "অতিথি";
  if (profile?.avatar_url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={profile.avatar_url} alt={name} width={size} height={size}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(232,163,61,.7)" }} />;
  return <span aria-hidden style={{ width: size, height: size, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "rgba(232,163,61,.25)", border: "2px solid rgba(232,163,61,.7)", fontWeight: 700 }}>
    {name.slice(0, 1)}
  </span>;
}
