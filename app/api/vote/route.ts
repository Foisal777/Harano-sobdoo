import { NextResponse } from "next/server";
import { demoStore } from "@/lib/store";
const hits = new Map<string, number[]>();
export async function POST(req: Request) {
  const { recordingId, session } = await req.json().catch(() => ({}));
  if (!recordingId || !session) return NextResponse.json({ ok: false, message: "তথ্য অসম্পূর্ণ" }, { status: 400 });
  const now = Date.now(), arr = (hits.get(session) || []).filter(t => now - t < 60000);
  if (arr.length >= 30) return NextResponse.json({ ok: false, message: "একটু ধীরে — প্রতি মিনিটে সর্বোচ্চ ৩০ ভোট" }, { status: 429 });
  arr.push(now); hits.set(session, arr);
  const key = `${session}:${recordingId}`;
  if (demoStore.votes.has(key)) demoStore.votes.delete(key); else demoStore.votes.add(key);
  return NextResponse.json({ ok: true, voted: demoStore.votes.has(key) });
}
