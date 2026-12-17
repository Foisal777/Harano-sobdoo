import { NextResponse } from "next/server";
import { demoStore, randomCode } from "@/lib/store";
import { supabaseAdmin } from "@/lib/supabase";
import { currentUserId } from "@/lib/auth-server";
export const runtime = "nodejs";
const MAX = 8 * 1024 * 1024;
const TYPES = ["audio/webm", "audio/mp4", "audio/mpeg", "audio/ogg", "audio/wav", "audio/x-m4a"];
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ ok: false, message: "ফর্ম পড়া যায়নি" }, { status: 400 });
  const voiceType = String(form.get("voiceType") || "");
  if (voiceType !== "dada" && voiceType !== "dadi")
    return NextResponse.json({ ok: false, message: "আগে দাদার কণ্ঠ / দাদির কণ্ঠ বেছে নিন" }, { status: 400 });
  if (form.get("consent") !== "yes")
    return NextResponse.json({ ok: false, message: "কণ্ঠদাতার সম্মতি আবশ্যক" }, { status: 400 });
  if (form.get("ageGroup") === "child" && form.get("guardianConsent") !== "yes")
    return NextResponse.json({ ok: false, message: "শিশুর ক্ষেত্রে অভিভাবকের সম্মতি আবশ্যক" }, { status: 400 });
  const audio = form.get("audio");
  if (!(audio instanceof File) || audio.size === 0)
    return NextResponse.json({ ok: false, message: "অডিও পাওয়া যায়নি — আবার রেকর্ড করুন" }, { status: 400 });
  if (audio.size > MAX) return NextResponse.json({ ok: false, message: "অডিও ৮MB-এর বেশি হতে পারবে না" }, { status: 413 });
  const baseType = audio.type.split(";")[0];
  if (baseType && !TYPES.includes(baseType))
    return NextResponse.json({ ok: false, message: `এই অডিও ফরম্যাট চলবে না (${baseType})` }, { status: 415 });
  const fields: Record<string, string> = {};
  for (const k of ["voiceType","speakerName","ageGroup","gender","occupation","generation","districtId","conceptId","variantId","wordBn","wordText","conceptText","durationSeconds"])
    fields[k] = String(form.get(k) || "").slice(0, 200);
  if (!fields.wordBn && fields.wordText) fields.wordBn = fields.wordText;
  const deleteCode = randomCode(12);
  const sb = supabaseAdmin();
  // Google login থাকলে কণ্ঠটা user-এর প্রোফাইলে জমে; guest-এরটাও জমা পড়ে, নামে save হয় না।
  const userId = await currentUserId();
  if (sb) {
    // Production path: audio goes to R2 via /api/upload-url; row inserted pending moderation.
    const { error } = await sb.from("recordings").insert({
      voice_type: voiceType, speaker_name: fields.speakerName, age_group: fields.ageGroup,
      gender: fields.gender, occupation: fields.occupation, generation: fields.generation,
      transcript_bn: fields.wordBn || null, consent: true, session_id: userId ?? "guest",
      user_id: userId, status: "pending", delete_code_hash: deleteCode, is_demo: false,
    });
    if (error) return NextResponse.json({ ok: false, message: "সংরক্ষণ ব্যর্থ — আবার চেষ্টা করুন" }, { status: 500 });
  } else {
    demoStore.recordings.push({ id: crypto.randomUUID(), fields: { ...fields, userId: userId ?? "" }, deleteCode, status: "pending", createdAt: new Date().toISOString(), audioBytes: audio.size });
  }
  return NextResponse.json({ ok: true, deleteCode, message: "ধন্যবাদ! কণ্ঠটি যাচাইয়ের (moderation) পর প্রকাশিত হবে। ডিলিট কোডটি যত্নে রাখুন।" });
}
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.action === "report") {
    demoStore.audit.push(`report:${body.recordingId}:${String(body.reason || "").slice(0, 200)}`);
    return NextResponse.json({ ok: true });
  }
  if (body.action === "delete-own") {
    const i = demoStore.recordings.findIndex(r => r.deleteCode === body.deleteCode);
    if (i >= 0) { demoStore.recordings.splice(i, 1); return NextResponse.json({ ok: true, message: "আপনার কণ্ঠ মুছে ফেলা হয়েছে" }); }
    return NextResponse.json({ ok: false, message: "ডিলিট কোড মেলেনি" }, { status: 404 });
  }
  return NextResponse.json({ ok: false }, { status: 400 });
}
