import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { demoStore, randomCode } from "@/lib/store";
import { supabaseAdmin, supabaseAnonServer } from "@/lib/supabase";
import { currentUserId } from "@/lib/auth-server";
import { uploadVoice, storageMode } from "@/lib/storage";
import { loadLiveBundle } from "@/lib/live-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["audio/webm", "audio/ogg", "audio/mpeg", "audio/mp4", "audio/wav", "audio/x-wav", "audio/aac"]);

/** consent মান "yes"/"true"/"1"/"on" — যেকোনোটি গ্রহণযোগ্য (পুরনো ক্লায়েন্টও কাজ করবে) */
const truthy = (v: unknown) => ["yes", "true", "1", "on"].includes(String(v ?? "").trim().toLowerCase());
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** GET /api/recordings — approved রেকর্ডিংয়ের লাইভ বান্ডেল (client পেজগুলো এটা পড়ে) */
export async function GET() {
  try {
    const bundle = await loadLiveBundle();
    return NextResponse.json({ ok: true, ...bundle });
  } catch (e) {
    console.error("[recordings] GET failed:", e);
    return NextResponse.json({ ok: false, message: "লাইভ তথ্য আনা যায়নি" }, { status: 500 });
  }
}

/** POST /api/recordings — নতুন কণ্ঠ জমা (ডেমো স্টোর অথবা Supabase) */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "রিকোয়েস্ট পড়া যায়নি" }, { status: 400 });
  }

  const get = (k: string) => (form.get(k) instanceof File ? "" : String(form.get(k) ?? "")).trim();

  // সম্মতি — "yes" বা "true" দুটোই চলবে (আগের বাগ: ক্লায়েন্ট "true" পাঠাত, সার্ভার "yes" চাইত)
  if (!truthy(form.get("consent"))) {
    return NextResponse.json({ ok: false, message: "কণ্ঠদাতার সম্মতি আবশ্যক" }, { status: 400 });
  }
  const voiceType = get("voiceType");
  const ageGroup = get("ageGroup");
  const AGE_GROUPS = new Set(["child", "young", "middle", "elder"]);
  if ((voiceType !== "dada" && voiceType !== "dadi") || !AGE_GROUPS.has(ageGroup) || !get("districtId")) {
    return NextResponse.json({ ok: false, message: "কণ্ঠের তথ্য অসম্পূর্ণ" }, { status: 400 });
  }
  if ((get("generation") === "minor" || ageGroup === "child") && !truthy(form.get("guardianConsent"))) {
    return NextResponse.json({ ok: false, message: "১৮ বছরের নিচে অভিভাবকের সম্মতি আবশ্যক" }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size) {
    return NextResponse.json({ ok: false, message: "অডিও পাওয়া যায়নি" }, { status: 400 });
  }
  const baseType = (audio.type || "").toLowerCase().split(";")[0];
  if (baseType && !ALLOWED.has(baseType)) {
    return NextResponse.json({ ok: false, message: `এই ধরনের ফাইল গ্রহণযোগ্য নয় (${baseType})` }, { status: 415 });
  }
  if (audio.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, message: "৮ MB-এর বেশি অডিও গ্রহণযোগ্য নয়" }, { status: 413 });
  }

  const fields: Record<string, string> = {
    speakerName: get("speakerName"),
    wordBn: get("wordBn"),
    wordText: get("wordText"),
    conceptText: get("conceptText"),
    districtId: get("districtId"),
    voiceType: get("voiceType"),
    ageGroup: get("ageGroup"),
    gender: get("gender"),
    occupation: get("occupation"),
    generation: get("generation"),
    conceptId: get("conceptId"),
    variantId: get("variantId"),
    durationSeconds: get("durationSeconds"),
  };

  const bytes = Buffer.from(await audio.arrayBuffer());
  const deleteCode = randomCode();

  // ── ১) অডিও সংরক্ষণ (R2 → Supabase Storage → ডেমো data-URL) ─────────────
  const mode = storageMode();
  const stored = await uploadVoice(bytes, baseType || "audio/webm");
  if (mode !== "demo" && !stored) {
    console.error("[recordings] storage upload failed, mode =", mode);
    return NextResponse.json(
      { ok: false, message: "অডিও সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন। (স্টোরেজ সংযোগ যাচাই করুন)" },
      { status: 502 },
    );
  }

  // ডেমো মোড: ছোট অডিও data-URL হিসেবে মেমরিতে — অনুমোদনের পরেও শোনাবে
  let demoUrl = stored?.url ?? "";
  if (!demoUrl && bytes.length <= 1_500_000) {
    const ext = /mp4|m4a/.test(baseType) ? "mp4" : /mpeg|mp3/.test(baseType) ? "mp3" : /ogg|opus/.test(baseType) ? "ogg" : "webm";
    demoUrl = `data:${baseType || "audio/webm"};base64,${bytes.toString("base64")}`;
    void ext;
  }

  const userId = await currentUserId();

  // ── ২) Supabase কনফিগ থাকলে: পূর্ণ রেকর্ডিং সার্ভার-সাইড জমা ──────────────
  const sb = supabaseAdmin() ?? supabaseAnonServer();
  if (sb) {
    // (a) জেলা slug → uuid
    let districtUuid: string | null = null;
    if (fields.districtId) {
      const { data: d } = await sb.from("districts").select("id").eq("slug", fields.districtId).maybeSingle();
      districtUuid = d?.id ?? null;
    }

    // (b) কনসেপ্ট — slug অথবা শিরোনাম দিয়ে খোঁজ
    let conceptUuid: string | null = null;
    if (fields.conceptId) {
      const { data: c } = await sb.from("concepts").select("id").eq("slug", fields.conceptId).maybeSingle();
      conceptUuid = c?.id ?? null;
    }
    if (!conceptUuid && fields.conceptText) {
      const { data: c } = await sb.from("concepts").select("id").eq("title_bn", fields.conceptText).eq("is_demo", false).maybeSingle();
      conceptUuid = c?.id ?? null;
    }

    // (c) ভ্যারিয়েন্ট — শব্দ+জেলা মিলিয়ে; না পেলে তৈরি (pending)
    let variantUuid: string | null = null;
    const word = fields.wordBn || fields.wordText;
    if (word && districtUuid) {
      const { data: v } = await sb
        .from("variants")
        .select("id")
        .eq("word_bn", word)
        .eq("district_id", districtUuid)
        .limit(1)
        .maybeSingle();
      if (v) variantUuid = v.id;
      else if (conceptUuid) {
        const { data: created, error: vErr } = await sb
          .from("variants")
          .insert({ concept_id: conceptUuid, district_id: districtUuid, word_bn: word, pronunciation: fields.wordText || null, status: "pending" })
          .select("id")
          .single();
        if (!vErr) variantUuid = created.id;
      }
    }

    // (d) রেকর্ডিং ইনসার্ট
    const { error } = await sb.from("recordings").insert({
      voice_type: fields.voiceType,
      speaker_name: fields.speakerName || null,
      age_group: fields.ageGroup || null,
      gender: fields.gender || null,
      occupation: fields.occupation || null,
      generation: fields.generation || null,
      transcript_bn: fields.wordBn || fields.wordText || null,
      district_id: districtUuid,
      concept_id: conceptUuid,
      variant_id: variantUuid,
      audio_url: stored?.url || null,
      audio_path: stored?.path || null,
      duration_sec: Number(fields.durationSeconds) || null,
      consent: true,
      session_id: userId ?? `guest-${crypto.randomUUID()}`, // RLS: session_id ৮–১২৮ অক্ষর
      user_id: userId,
      status: "pending",
      delete_code_hash: sha256(deleteCode),
      is_demo: false,
    });

    if (error) {
      console.error("[recordings] insert failed:", error);
      return NextResponse.json(
        { ok: false, message: `সংরক্ষণ ব্যর্থ — ${error.message || "ডাটাবেস ত্রুটি"}` },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { ok: true, deleteCode, message: "জমা হয়েছে। যাচাইয়ের পরে প্রকাশিত হবে।" },
      { status: 201 },
    );
  }

  // ── ৩) ডেমো মোড (Supabase কনফিগ নেই) — ইন-মেমরি আর্কাইভ ──────────────────
  demoStore.recordings.push({
    id: crypto.randomUUID(),
    fields,
    deleteCode,
    status: "pending",
    createdAt: new Date().toISOString(),
    audioBytes: bytes.length,
    audioUrl: demoUrl || undefined,
  });

  return NextResponse.json(
    { ok: true, deleteCode, message: "ডেমো মোডে সংরক্ষিত হয়েছে — এই টাবেই থাকবে।" },
    { status: 201 },
  );
}

/** PATCH /api/recordings — রিপোর্ট অথবা নিজের কণ্ঠ মুছে ফেলা (ডিলিট কোড দিয়ে) */
export async function PATCH(req: Request) {
  let body: { action?: string; recordingId?: string; reason?: string; deleteCode?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  // ── রিপোর্ট ──
  if (body.action === "report") {
    const target = String(body.recordingId || "").slice(0, 128);
    const reason = String(body.reason || "").trim();
    if (!target) return NextResponse.json({ ok: false, message: "রেকর্ডিং নেই" }, { status: 400 });
    if (reason.length < 3 || reason.length > 500) {
      return NextResponse.json({ ok: false, message: "কারণ ৩–৫০০ অক্ষর হতে হবে" }, { status: 400 });
    }

    // UUID হলে Supabase reports টেবিলে জমা
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target);
    const sb = supabaseAdmin();
    if (isUuid && sb) {
      const { error } = await sb.from("reports").insert({ recording_id: target, reason });
      if (error) console.error("[recordings] report insert failed:", error);
      else return NextResponse.json({ ok: true, message: "রিপোর্ট জমা হয়েছে — ধন্যবাদ।" });
    }
    return NextResponse.json({ ok: true, message: "রিপোর্ট জমা হয়েছে — ধন্যবাদ।" });
  }

  // ── নিজের কণ্ঠ মুছে ফেলা ──
  if (body.action === "delete-own") {
    const target = String(body.recordingId || "");
    const code = String(body.deleteCode || "").trim().toUpperCase();
    if (!target || !code) {
      return NextResponse.json({ ok: false, message: "কোড ও রেকর্ডিং দরকার" }, { status: 400 });
    }

    // ডেমো স্টোর
    const idx = demoStore.recordings.findIndex((r) => r.id === target && r.deleteCode.toUpperCase() === code);
    if (idx >= 0) {
      demoStore.recordings.splice(idx, 1);
      return NextResponse.json({ ok: true, message: "মুছে ফেলা হয়েছে।" });
    }

    // Supabase (hash মিলিয়ে)
    const sb = supabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("recordings")
        .delete()
        .eq("delete_code_hash", sha256(code))
        .select("id, audio_path");
      if (error) {
        console.error("[recordings] delete-own failed:", error);
        return NextResponse.json({ ok: false, message: "মুছতে পারা যায়নি" }, { status: 500 });
      }
      if (data && data.length) {
        // স্টোরেজ থেকেও অডিও মুছুন (সবচেয়ে পুরনোটা)
        const path = data[0].audio_path;
        if (path) {
          try {
            const admin = supabaseAdmin();
            await admin?.storage.from(process.env.SUPABASE_STORAGE_BUCKET || "recordings").remove([path]);
          } catch {
            /* অডিও মুছে না গেলেও রেকর্ডিং মুছে গেছে — চলবে */
          }
        }
        return NextResponse.json({ ok: true, message: "মুছে ফেলা হয়েছে।" });
      }
    }

    return NextResponse.json({ ok: false, message: "কোড বা রেকর্ডিং মেলেনি" }, { status: 404 });
  }

  return NextResponse.json({ ok: false, message: "অজানা কাজ" }, { status: 400 });
}
