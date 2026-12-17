"use client";
// আমার প্রোফাইল — Google login করলে নাম/জেলা/ছবি edit করে save করা যায়,
// leaderboard-এ নাম ওঠে। Guest-এর জন্য কোনো দেয়াল নেই, শুধু আমন্ত্রণ।
import Link from "next/link";
import { useEffect, useState } from "react";
import { districts } from "@/lib/data";
import { supabaseBrowser } from "@/lib/supabase";
import { Avatar, GOOGLE_DEMO_MSG, GoogleButton, useAuth } from "@/components/AuthProvider";
import { SectionHead, bn, toast } from "@/components/ui";

interface MyRec { id: string; speaker_name: string | null; voice_type: string; status: string; vote_count: number; is_demo: boolean; created_at: string; }

export default function ProfilePage() {
  const { user, profile, loading, configured, signOut, refreshProfile } = useAuth();
  const [name, setName] = useState(""), [district, setDistrict] = useState(""),
    [bio, setBio] = useState(""), [avatar, setAvatar] = useState(""), [saving, setSaving] = useState(false);
  const [mine, setMine] = useState<MyRec[]>([]), [votesGiven, setVotesGiven] = useState(0);
  const [loginFailed, setLoginFailed] = useState(false);

  useEffect(() => { setLoginFailed(new URLSearchParams(location.search).get("login") === "failed"); }, []);
  useEffect(() => {
    if (!profile) return;
    setName(profile.display_name ?? ""); setDistrict(profile.district_slug ?? "");
    setBio(profile.bio ?? ""); setAvatar(profile.avatar_url ?? "");
  }, [profile]);
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb || !user) return;
    sb.from("recordings").select("id,speaker_name,voice_type,status,vote_count,is_demo,created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50)
      .then(({ data }) => setMine((data as MyRec[]) ?? []));
    sb.from("votes").select("id", { count: "exact", head: true }).eq("user_id", user.id)
      .then(({ count }) => setVotesGiven(count ?? 0));
  }, [user]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const sb = supabaseBrowser();
    if (!sb || !user) { toast(GOOGLE_DEMO_MSG); return; }
    setSaving(true);
    const { error } = await sb.from("profiles").update({
      display_name: name.trim().slice(0, 80) || null,
      district_slug: district || null,
      bio: bio.trim().slice(0, 200) || null,
      avatar_url: avatar.trim().slice(0, 500) || null,
      updated_at: new Date().toISOString(),
    }).eq("id", user.id);
    setSaving(false);
    if (error) toast("Save হয়নি — আবার চেষ্টা করুন।");
    else { toast("✓ প্রোফাইল save হয়েছে — leaderboard-এ এই নামই দেখাবে।"); refreshProfile(); }
  }

  if (loading) return <div className="card max-w-xl mx-auto mt-8"><p>লোড হচ্ছে…</p></div>;

  if (!user) return <div className="flex flex-col gap-5 max-w-xl mx-auto reveal">
    <div><p className="eyebrow">আমার প্রোফাইল</p><h1 className="serifbn text-3xl sm:text-4xl">🌾 আপনার নামটা উঠানে থাকুক</h1></div>
    {loginFailed && <p className="card" role="alert">Google login শেষ হয়নি — আবার চেষ্টা করুন। Supabase-এ Google provider ও redirect URL ঠিক আছে কিনা README দেখে মিলিয়ে নিন।</p>}
    <section className="card">
      <p className="opacity-90">Google দিয়ে লগইন করলে আপনার <strong>নাম, ছবি আর জেলা leaderboard-এ</strong> দেখাবে, প্রোফাইল edit করে save করতে পারবেন, কণ্ঠ/ভোট/খেলার পয়েন্ট জমবে।</p>
      <p className="opacity-85 mt-2">Login না করলেও <strong>সব দেখতে, শুনতে, রেকর্ড করতে, ভোট দিতে, খেলতে</strong> পারবেন — শুধু সেগুলো আপনার নামে save হয়ে থাকবে না।</p>
      <div className="mt-5"><GoogleButton next="/profile" /></div>
      {!configured && <p className="text-sm opacity-80 mt-4">🏮 {GOOGLE_DEMO_MSG}</p>}
    </section>
    <section className="card"><SectionHead title="login ছাড়াই যা যা করা যায়" />
      <p className="flex gap-2 flex-wrap">
        <Link className="btn btn-ghost btn-sm" href="/map">🗺️ মানচিত্র</Link>
        <Link className="btn btn-ghost btn-sm" href="/record">🎙️ কণ্ঠ দিন</Link>
        <Link className="btn btn-ghost btn-sm" href="/game">🎲 খেলা</Link>
        <Link className="btn btn-ghost btn-sm" href="/leaderboard">🏆 লিডারবোর্ড</Link>
      </p>
    </section>
  </div>;

  const approved = mine.filter(r => r.status === "approved").length;
  const votesReceived = mine.reduce((s, r) => s + (r.vote_count || 0), 0);
  const badges = [
    approved >= 1 && "🎙️ প্রথম কণ্ঠ", approved >= 5 && "🌾 পাঁচ কণ্ঠের মানুষ",
    votesReceived >= 10 && "♥ প্রিয় কণ্ঠ", (profile?.game_best ?? 0) >= 80 && "🎲 জেলা-চেনা",
    votesGiven >= 10 && "🗳️ এটাই বলি বন্ধু",
  ].filter(Boolean) as string[];

  return <div className="flex flex-col gap-6 max-w-2xl mx-auto reveal">
    <div className="flex items-center gap-4 flex-wrap">
      <Avatar profile={profile} size={72} />
      <div className="flex-1 min-w-[200px]">
        <p className="eyebrow">আমার প্রোফাইল</p>
        <h1 className="serifbn text-3xl">{profile?.display_name?.trim() || "নাম দিন"}</h1>
        <p className="opacity-80 text-sm">{user.email}</p>
      </div>
      <button className="btn btn-ghost" onClick={signOut}>লগআউট</button>
    </div>

    <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center" aria-label="আমার হিসাব">
      {[[bn(profile?.points ?? 0), "⭐ পয়েন্ট"], [bn(approved), "🎙️ অনুমোদিত কণ্ঠ"],
        [bn(votesReceived), "♥ পাওয়া ভোট"], [bn(profile?.game_best ?? 0), "🎲 খেলার সেরা"]]
        .map(([n, label]) => <div key={label} className="card"><p className="stat-num">{n}</p><p className="text-sm opacity-75">{label}</p></div>)}
    </section>
    {badges.length > 0 && <p className="flex gap-2 flex-wrap">{badges.map(b => <span key={b} className="badge badge-green">{b}</span>)}</p>}

    <form className="card" onSubmit={save}>
      <SectionHead title="✏️ প্রোফাইল edit করুন" />
      <label>নাম (leaderboard-এ এটাই দেখাবে)</label>
      <input value={name} onChange={e => setName(e.target.value)} maxLength={80} placeholder="যেমন: রহিম উদ্দিন" />
      <label>আমার জেলা</label>
      <select value={district} onChange={e => setDistrict(e.target.value)}>
        <option value="">জেলা বেছে নিন</option>
        {districts.map(d => <option key={d.slug} value={d.slug}>{d.nameBn} ({d.nameEn})</option>)}
      </select>
      <label>ছোট পরিচয় (bio)</label>
      <input value={bio} onChange={e => setBio(e.target.value)} maxLength={200} placeholder="যেমন: সিলেটের পাড়ার শব্দ জমাই" />
      <label>ছবির লিংক (avatar URL — খালি রাখলে Google-এর ছবি)</label>
      <input value={avatar} onChange={e => setAvatar(e.target.value)} maxLength={500} placeholder="https://…" inputMode="url" />
      <button className="btn mt-5" type="submit" disabled={saving}>{saving ? "Save হচ্ছে…" : "💾 Save করুন"}</button>
      <Link href="/leaderboard" className="btn btn-ghost ml-2">🏆 Leaderboard দেখুন</Link>
    </form>

    <section className="card">
      <SectionHead title="🎙️ আমার কণ্ঠ" href="/record" linkLabel="নতুন কণ্ঠ দিন" />
      {mine.length === 0
        ? <p className="opacity-85">এখনো আপনার নামে কোনো কণ্ঠ save হয়নি। <Link href="/record">প্রথম কণ্ঠটা দিন →</Link></p>
        : mine.map((r, i) => <p key={r.id} className="py-2 flex gap-2 flex-wrap items-center"
            style={{ borderTop: i ? "1px solid rgba(246,236,217,.12)" : "none" }}>
            <span>{r.voice_type === "dada" ? "👴" : "👵"}</span>
            <strong>{r.speaker_name || "কণ্ঠ"}</strong>
            <span className="badge">{r.status === "approved" ? "✅ প্রকাশিত" : r.status === "pending" ? "⏳ যাচাই বাকি" : r.status}</span>
            <span className="badge ml-auto">♥ {bn(r.vote_count || 0)}</span>
          </p>)}
      <p className="text-sm opacity-75 mt-3">আপনি ভোট দিয়েছেন {bn(votesGiven)}টি কণ্ঠে।</p>
    </section>
  </div>;
}
