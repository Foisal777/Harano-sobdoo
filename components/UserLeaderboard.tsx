"use client";
// মানুষের লিডারবোর্ড — Google login করা user-রা পয়েন্ট অনুযায়ী।
// Guest সব দেখতে পারবে; নিজের নাম তুলতে Google login লাগবে।
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { districtBySlug } from "@/lib/data";
import type { Profile } from "@/lib/types";
import { Avatar, GoogleButton, useAuth } from "@/components/AuthProvider";
import { SectionHead, bn } from "@/components/ui";

export default function UserLeaderboard() {
  const { user, configured } = useAuth();
  const [rows, setRows] = useState<Profile[] | null>(null);
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) { setRows([]); return; }
    sb.from("profiles")
      .select("id,email,display_name,avatar_url,district_slug,bio,points,game_best,role")
      .order("points", { ascending: false }).limit(20)
      .then(({ data }) => setRows((data as Profile[]) ?? []));
  }, []);
  const medals = ["🥇", "🥈", "🥉"];
  return <section className="card" aria-label="মানুষের লিডারবোর্ড">
    <SectionHead title="🌾 কণ্ঠের মানুষ (Google login করা)" href="/profile" linkLabel="আমার প্রোফাইল" />
    <p className="opacity-85 text-sm mb-3">
      পয়েন্ট আসে অনুমোদিত কণ্ঠ, পাওয়া ভোট আর খেলার স্কোর থেকে।
      {!user && " নিজের নাম এখানে তুলতে Google দিয়ে লগইন করুন — login ছাড়াও সব দেখা/শোনা যাবে, শুধু save হবে না।"}
    </p>
    {!configured && <p className="opacity-85">🏮 ডেমো মোড: Supabase connect করে Google login চালু করলেই আসল মানুষের নাম এখানে উঠবে।</p>}
    {configured && rows === null && <p className="opacity-75">লোড হচ্ছে…</p>}
    {configured && rows !== null && rows.length === 0 &&
      <p className="opacity-85">এখনো কেউ Google login করে নাম তোলেনি — প্রথমজন হোন!</p>}
    {rows?.map((p, i) => {
      const d = p.district_slug ? districtBySlug(p.district_slug) : undefined;
      const me = user?.id === p.id;
      return <div key={p.id} className="py-2.5 flex items-center gap-3 flex-wrap"
        style={{ borderTop: i ? "1px solid rgba(246,236,217,.12)" : "none", background: me ? "rgba(232,163,61,.12)" : undefined, borderRadius: 10, paddingInline: 8 }}>
        <span className="text-xl w-9 text-center" aria-hidden>{medals[i] ?? bn(i + 1) + "."}</span>
        <Avatar profile={p} size={42} />
        <span className="flex-1 min-w-[140px]">
          <strong className="serifbn text-lg">{p.display_name?.trim() || "নামহীন কণ্ঠ"}{me ? " (আপনি)" : ""}</strong>
          <span className="block text-sm opacity-75">{d ? d.nameBn + " জেলা" : "জেলা দেওয়া হয়নি"}{p.bio ? " · " + p.bio : ""}</span>
        </span>
        <span className="badge">⭐ {bn(p.points ?? 0)} পয়েন্ট</span>
        <span className="badge badge-green">🎲 সেরা {bn(p.game_best ?? 0)}</span>
      </div>;
    })}
    {!user && <div className="mt-4 flex gap-3 flex-wrap items-center">
      <GoogleButton next="/leaderboard" label="Google দিয়ে লগইন করে নাম তুলুন" />
      <Link href="/game" className="btn btn-ghost">আগে খেলে দেখুন</Link>
    </div>}
  </section>;
}
