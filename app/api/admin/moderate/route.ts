import { NextResponse } from "next/server";
import { demoStore } from "@/lib/store";
import { supabaseAdmin, supabaseAnonServer } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin-auth";
import { concepts, variants, recordings } from "@/lib/data";
import type { PendingRec } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const logAudit = (line: string) => {
  demoStore.audit.push(`${new Date().toISOString()} — ${line}`);
};

async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return NextResponse.json({ ok: false, message: "অনুমতি নেই" }, { status: 401 });
}

type DbPendingRow = {
  id: string; voice_type: string; speaker_name: string | null; age_group: string | null;
  gender: string | null; occupation: string | null; generation: string | null;
  transcript_bn: string | null; audio_url: string | null; duration_sec: number | null;
  created_at: string; user_id: string | null; status: string;
  districts: { slug: string } | null; concepts: { title_bn: string } | null;
};

/** Supabase-এর pending → প্যানেলের আকৃতি */
async function dbPending(): Promise<(PendingRec & { source: "db" })[]> {
  const sb = supabaseAdmin();
  if (!sb) return [];
  const { data, error } = await sb
    .from("recordings")
    .select(
      "id, voice_type, speaker_name, age_group, gender, occupation, generation, transcript_bn, audio_url, duration_sec, created_at, user_id, status, districts(slug), concepts(title_bn)",
    )
    .eq("status", "pending")
    .eq("is_demo", false)
    .order("created_at", { ascending: true })
    .limit(100);
  if (error) {
    console.error("[moderate] pending select failed:", error);
    return [];
  }
  return ((data ?? []) as unknown as DbPendingRow[]).map((r) => ({
    id: r.id,
    source: "db" as const,
    status: r.status,
    createdAt: r.created_at,
    audioBytes: 0, // বাইট সাইজ সংরক্ষিত নয় — প্যানেল URL থেকে প্লে করবে
    audioUrl: r.audio_url ?? undefined,
    deleteCode: "",
    fields: {
      speakerName: r.speaker_name ?? "",
      voiceType: r.voice_type,
      ageGroup: r.age_group ?? "",
      gender: r.gender ?? "",
      occupation: r.occupation ?? "",
      generation: r.generation ?? "",
      districtId: r.districts?.slug ?? "",
      conceptText: r.concepts?.title_bn ?? "",
      wordBn: r.transcript_bn ?? "",
      durationSeconds: r.duration_sec != null ? String(r.duration_sec) : "",
      userId: r.user_id ?? "",
    },
  }));
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const sb = supabaseAdmin();

  // DB-তে ডেমো রো সংখ্যা (প্যানেলের "ডেটাবেসে ডেমো" লাইন)
  let dbDemo: { recordings: number; variants: number; concepts: number } | null = null;
  if (sb) {
    const counts = await Promise.all(
      ["recordings", "variants", "concepts"].map(async (t) => {
        const { count } = await sb.from(t).select("id", { count: "exact", head: true }).eq("is_demo", true);
        return count ?? 0;
      }),
    );
    dbDemo = { recordings: counts[0], variants: counts[1], concepts: counts[2] };
  }

  // DB pending + demoStore pending একসাথে
  const [fromDb] = await Promise.all([dbPending()]);
  const fromDemo: (PendingRec & { source: "demo" })[] = demoStore.recordings
    .filter((r) => r.status === "pending")
    .map((r) => ({
      ...r,
      audioUrl: r.audioUrl || (r.audioData ? `/api/recordings/audio?id=${r.id}` : undefined),
      source: "demo" as const,
    }));

  return NextResponse.json({
    ok: true,
    pending: [...fromDb, ...fromDemo],
    audit: [...demoStore.audit].slice(-50).reverse(),
    demo: {
      db: dbDemo,
      seeded: recordings.filter((r) => r.isDemo).map((r) => ({
        id: r.id,
        word: variants.find((v) => v.id === r.variantId)?.wordBn ?? "",
        speaker: r.speakerName,
        voiceType: r.voiceType,
      })),
      concepts: concepts.filter((c) => c.isDemo).length,
      variants: variants.filter((v) => v.isDemo).length,
      // ইন-মেমরি ডেমো স্টোর (Supabase ছাড়া চলা অংশ)
      storePending: demoStore.recordings.filter((r) => r.status === "pending").length,
      storeTotal: demoStore.recordings.length,
      votes: demoStore.votes.size,
    },
    env: {
      supabase: Boolean(sb ?? supabaseAnonServer()),
      serviceRole: Boolean(sb),
    },
  });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const b = (await req.json().catch(() => ({}))) as {
    id?: string; status?: string; voiceType?: string; action?: string; target?: string;
  };

  // সব ডেমো একসাথে / একটা করে মুছা (Supabase-এর is_demo row)
  if (b.action === "delete-all-demo" || b.action === "delete-demo-item") {
    const sb = supabaseAdmin();
    const deleted: Record<string, number> = {};
    if (sb) {
      if (b.action === "delete-demo-item" && b.id) {
        const { data } = await sb.from("recordings").delete().eq("id", b.id).eq("is_demo", true).select("id");
        deleted.recordings = data?.length ?? 0;
      } else {
        for (const t of ["recordings", "variants", "concepts", "capsules", "family_vaults"]) {
          const { data } = await sb.from(t).delete().eq("is_demo", true).select("id");
          deleted[t] = data?.length ?? 0;
        }
      }
    }
    logAudit(`${b.action}:${JSON.stringify(deleted)}`);
    return NextResponse.json({
      ok: true, deleted, dbConnected: Boolean(sb),
      message: sb
        ? "ডেমো তথ্য ডেটাবেস থেকে মুছে ফেলা হয়েছে।"
        : "Supabase এখনো connect হয়নি — ডেমো কণ্ঠ app-এর ভেতরে সেট করা, শোনা যাচ্ছে। Connect করার পর এখান থেকেই সব মুছতে পারবেন।",
    });
  }

  if (b.action === "ban") {
    logAudit(`ban:${String(b.target ?? "").slice(0, 100)}`);
    return NextResponse.json({ ok: true });
  }

  const status = b.status;
  if (!b.id || !status || !["approved", "rejected", "flagged", "removed"].includes(status)) {
    return NextResponse.json({ ok: false, message: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  // ডেমো স্টোরের আইডি হলে ওখানেই আপডেট
  const rec = demoStore.recordings.find((r) => r.id === b.id);
  if (rec) {
    rec.status = status;
    if (b.voiceType === "dada" || b.voiceType === "dadi") rec.fields.voiceType = b.voiceType;
    logAudit(`ডেমো moderate:${rec.id.slice(0, 8)}:${status}`);
    return NextResponse.json({ ok: true, status, source: "demo" });
  }

  // Supabase রেকর্ডিং (UUID)
  const sb = supabaseAdmin();
  if (sb && UUID.test(b.id)) {
    const patch: Record<string, unknown> = { status: status === "removed" ? "rejected" : status, updated_at: new Date().toISOString() };
    if (status === "approved") patch.approved_at = new Date().toISOString();
    if (b.voiceType === "dada" || b.voiceType === "dadi") patch.voice_type = b.voiceType;

    const { data, error } = await sb.from("recordings").update(patch).eq("id", b.id).select("id, user_id").maybeSingle();
    if (error) {
      console.error("[moderate] update failed:", error);
      return NextResponse.json({ ok: false, message: "আপডেট ব্যর্থ" }, { status: 500 });
    }

    // অনুমোদনের সময় কণ্ঠদাতার পয়েন্ট +৫
    if (status === "approved" && data?.user_id) {
      const { data: prof } = await sb.from("profiles").select("points").eq("id", data.user_id).maybeSingle();
      await sb.from("profiles").update({ points: (prof?.points ?? 0) + 5 }).eq("id", data.user_id);
    }

    logAudit(`ডাটাবেস moderate:${b.id.slice(0, 8)}:${status}`);
    return NextResponse.json({ ok: true, status, source: "db" });
  }

  return NextResponse.json({ ok: false, message: "রেকর্ডিং পাওয়া যায়নি" }, { status: 404 });
}
