import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { demoStore } from "@/lib/store";
import { supabaseAdmin } from "@/lib/supabase";
import { concepts, variants, recordings } from "@/lib/data";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const sb = supabaseAdmin();
  let dbDemo: { recordings: number; variants: number; concepts: number } | null = null;
  if (sb) {
    const counts = await Promise.all(["recordings", "variants", "concepts"].map(async (t) => {
      const { count } = await sb.from(t).select("id", { count: "exact", head: true }).eq("is_demo", true);
      return count ?? 0;
    }));
    dbDemo = { recordings: counts[0], variants: counts[1], concepts: counts[2] };
  }
  return NextResponse.json({
    ok: true, pending: demoStore.recordings, audit: demoStore.audit.slice(-50),
    demo: {
      db: dbDemo,
      seeded: recordings.filter(r => r.isDemo).map(r => ({
        id: r.id, word: variants.find(v => v.id === r.variantId)?.wordBn ?? "",
        speaker: r.speakerName, voiceType: r.voiceType,
      })),
      concepts: concepts.filter(c => c.isDemo).length,
      variants: variants.filter(v => v.isDemo).length,
    },
  });
}
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  // সব ডেমো একসাথে মোছা / একটা একটা করে মোছা (Supabase-এর is_demo row)।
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
    demoStore.audit.push(`${b.action}:${JSON.stringify(deleted)}:${new Date().toISOString()}`);
    return NextResponse.json({ ok: true, deleted, dbConnected: Boolean(sb),
      message: sb ? "ডেমো তথ্য ডেটাবেস থেকে মুছে ফেলা হয়েছে।"
                  : "Supabase এখনো connect হয়নি — ডেমো কণ্ঠ app-এর ভেতরে সেট করা, শোনা যাচ্ছে। Connect করার পর এখান থেকেই সব মুছতে পারবেন।" });
  }
  const rec = demoStore.recordings.find(r => r.id === b.id);
  if (rec && ["approved","rejected","removed"].includes(b.status)) {
    rec.status = b.status;
    if (b.voiceType === "dada" || b.voiceType === "dadi") rec.fields.voiceType = b.voiceType;
    demoStore.audit.push(`moderate:${rec.id}:${b.status}:${new Date().toISOString()}`);
  }
  if (b.action === "ban") demoStore.audit.push(`ban:${String(b.target || "").slice(0,100)}`);
  return NextResponse.json({ ok: true });
}
