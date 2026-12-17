// Server-side live bundle loader — সার্ভার কম্পোনেন্ট ও API route থেকে কল হবে।
// demoStore (ইন-মেমরি) + Supabase (approved non-demo) → একটি মানচিত্র।
import { demoStore } from "./store";
import { supabaseAdmin, supabaseAnonServer } from "./supabase";
import {
  emptyBundle,
  mapDbConcepts,
  mapDbRecordings,
  mapDemoRecordings,
  type DbConceptRow,
  type DbRecordingRow,
  type LiveBundle,
} from "./live-map";

export async function loadLiveBundle(): Promise<LiveBundle> {
  const bundle = emptyBundle();

  // 1) ডেমো/ইন-মেমরি রেকর্ডিং (demo mode-এ এখানেই আসে)
  try {
    mapDemoRecordings(demoStore.recordings, bundle);
  } catch (e) {
    console.error("[live] demo map failed:", e);
  }

  // 2) Supabase — approved, non-demo রেকর্ডিং + নতুন কনসেপ্ট
  const sb = supabaseAdmin() ?? supabaseAnonServer();
  if (!sb) return bundle;

  try {
    const [recs, cons] = await Promise.all([
      sb
        .from("recordings")
        .select(
          "id, voice_type, speaker_name, age_group, gender, occupation, generation, transcript_bn, audio_url, vote_count, created_at, duration_sec, district_id, concept_id, districts(slug), concepts(slug)",
        )
        .eq("status", "approved")
        .eq("is_demo", false)
        .order("created_at", { ascending: false })
        .limit(200),
      sb
        .from("concepts")
        .select("slug, title_bn, title_en, category")
        .eq("status", "approved")
        .eq("is_demo", false)
        .limit(500),
    ]);

    if (recs.data) mapDbRecordings(recs.data as unknown as DbRecordingRow[], bundle);
    if (cons.data) mapDbConcepts(cons.data as unknown as DbConceptRow[], bundle);
  } catch (e) {
    console.error("[live] supabase load failed:", e);
  }

  return bundle;
}
