import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase";

// খেলার স্কোর save — শুধু Google login করা user-এর জন্য (leaderboard পয়েন্ট)।
// Guest খেলতে পারবে, স্কোর শুধু তার browser-এ থাকবে, save হবে না।
export async function POST(req: Request) {
  const { score } = await req.json().catch(() => ({}));
  const s = Math.max(0, Math.min(1000, Math.floor(Number(score) || 0)));
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ ok: true, saved: false, message: "Guest স্কোর save হয় না — Google login করলে leaderboard-এ উঠবে।" });
  const sb = supabaseAdmin();
  if (!sb) return NextResponse.json({ ok: true, saved: false });
  await sb.from("game_scores").insert({ user_id: userId, score: s });
  const { data: prof } = await sb.from("profiles").select("points,game_best").eq("id", userId).maybeSingle();
  const best = Math.max(prof?.game_best ?? 0, s);
  const points = (prof?.points ?? 0) + s;
  await sb.from("profiles").update({ points, game_best: best, updated_at: new Date().toISOString() }).eq("id", userId);
  return NextResponse.json({ ok: true, saved: true, points, game_best: best });
}
