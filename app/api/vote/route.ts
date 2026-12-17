import { NextResponse } from "next/server";
import { demoStore } from "@/lib/store";
import { currentUserId } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hits = new Map<string, number[]>();
export async function POST(req: Request) {
  const { recordingId, session } = await req.json().catch(() => ({}));
  if (!recordingId || !session) return NextResponse.json({ ok: false, message: "তথ্য অসম্পূর্ণ" }, { status: 400 });
  const now = Date.now(), arr = (hits.get(session) || []).filter(t => now - t < 60000);
  if (arr.length >= 30) return NextResponse.json({ ok: false, message: "একটু ধীরে — প্রতি মিনিটে সর্বোচ্চ ৩০ ভোট" }, { status: 429 });
  arr.push(now); hits.set(session, arr);
  const key = `${session}:${recordingId}`;
  if (demoStore.votes.has(key)) demoStore.votes.delete(key); else demoStore.votes.add(key);
  const voted = demoStore.votes.has(key);
  // Google login থাকলে ভোটটা user-এর নামে save হয় (leaderboard পয়েন্টসহ);
  // guest-এর ভোটও গোনা হয়, শুধু নামে save হয় না।
  const userId = await currentUserId();
  const sb = supabaseAdmin();
  if (sb && UUID.test(String(recordingId))) {
    if (voted) {
      const { error } = await sb.from("votes").insert({ recording_id: recordingId, session_id: session, user_id: userId });
      if (!error) {
        const { data: rec } = await sb.from("recordings").select("vote_count,user_id").eq("id", recordingId).maybeSingle();
        if (rec) await sb.from("recordings").update({ vote_count: (rec.vote_count ?? 0) + 1 }).eq("id", recordingId);
        if (userId) await addPoints(sb, userId, 1);
        if (rec?.user_id && rec.user_id !== userId) await addPoints(sb, rec.user_id, 2);
      }
    } else {
      await sb.from("votes").delete().eq("recording_id", recordingId).eq("session_id", session);
      const { data: rec } = await sb.from("recordings").select("vote_count").eq("id", recordingId).maybeSingle();
      if (rec) await sb.from("recordings").update({ vote_count: Math.max(0, (rec.vote_count ?? 1) - 1) }).eq("id", recordingId);
    }
  }
  return NextResponse.json({ ok: true, voted, savedToProfile: Boolean(userId) });
}

async function addPoints(sb: NonNullable<ReturnType<typeof supabaseAdmin>>, userId: string, n: number) {
  const { data } = await sb.from("profiles").select("points").eq("id", userId).maybeSingle();
  if (data) await sb.from("profiles").update({ points: (data.points ?? 0) + n }).eq("id", userId);
}
