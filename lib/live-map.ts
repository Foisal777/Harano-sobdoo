// DB/demo-store কণ্ঠকে app-এর প্রচলিত Recording/Variant/Concept shape-এ রূপান্তর।
// সার্ভার (lib/live-server) ও API route — দুটোই এটা ব্যবহার করে; client-এ শুধু টাইপ।
import type { Concept, Recording, Variant } from "./types";
import { concepts as staticConcepts, variantById, districtVoiceCount } from "./data";

export interface LiveBundle {
  recordings: Recording[];
  variants: Variant[];
  concepts: Concept[];
  /** districtId (slug) → লাইভ/ডেমো-স্টোর কণ্ঠসংখ্যা (static-এর বাইরে)। */
  counts: Record<string, number>;
}

export const emptyBundle = (): LiveBundle => ({ recordings: [], variants: [], concepts: [], counts: {} });

export const incCount = (b: LiveBundle, districtId?: string) => {
  if (districtId) b.counts[districtId] = (b.counts[districtId] ?? 0) + 1;
};

/** static district id হলো slug — DB embed থেকেও slug আসে, তাই সরাসরি মিলে। */
export const districtOfVariant = (v: Variant | undefined): string | undefined => {
  if (!v) return undefined;
  if (v.districtId) return v.districtId;
  return undefined;
};

export function findVariant(rec: Recording, bundle: LiveBundle): Variant | undefined {
  return bundle.variants.find((v) => v.id === rec.variantId) ?? variantById(rec.variantId);
}

export function districtOfRecording(rec: Recording, bundle: LiveBundle): string | undefined {
  return findVariant(rec, bundle)?.districtId;
}

/** static + live মিলিয়ে জেলার কণ্ঠসংখ্যা। */
export function mergedVoiceCount(districtId: string, bundle: LiveBundle): number {
  return districtVoiceCount(districtId) + (bundle.counts[districtId] ?? 0);
}

/** demoStore-এর pending/approved রেকর্ডিং → live bundle (ডেমো মোডে end-to-end দেখার জন্য)。 */
interface DemoRec {
  id: string;
  fields: Record<string, string>;
  status: string;
  createdAt: string;
  audioBytes: number;
  audioUrl?: string;
  audioData?: string;
  audioType?: string;
}

export function mapDemoRecordings(rows: DemoRec[], bundle: LiveBundle): void {
  for (const r of rows) {
    if (r.status !== "approved") continue;
    const f = r.fields || {};
    const voiceType = f.voiceType === "dadi" ? "dadi" : "dada";
    const staticVariant = f.variantId ? variantById(f.variantId) : undefined;
    const word = f.wordBn || f.wordText || f.conceptText || "";
    const districtId = staticVariant?.districtId || f.districtId || "";
    const conceptId = staticVariant?.conceptId || (f.conceptId && conceptExists(f.conceptId) ? f.conceptId : "");

    let variantId = staticVariant?.id;
    if (!variantId) {
      const key = `${conceptId}|${districtId}|${word}`;
      const found = bundle.variants.find((v) => `${v.conceptId}|${v.districtId}|${v.wordBn}` === key);
      if (found) variantId = found.id;
      else {
        variantId = `live-${r.id}`;
        bundle.variants.push({ id: variantId, conceptId, wordBn: word, roman: "", districtId, note: "সদ্য জমা পড়া কণ্ঠ", isDemo: false });
      }
    }
    bundle.recordings.push({
      id: r.id,
      variantId,
      voiceType,
      speakerName: f.speakerName || "অজ্ঞাত কণ্ঠদাতা",
      ageGroup: (f.ageGroup as Recording["ageGroup"]) || "elder",
      gender: (f.gender as Recording["gender"]) || "other",
      occupation: f.occupation || "",
      generation: (f.generation as Recording["generation"]) || "grandparent",
      // অডিও: storage URL থাকলে সেটা, নয়তো ডেমো endpoint (approve-এর পরেই শোনা যায়)
      audioUrl: r.audioUrl || (r.audioData ? `/api/recordings/audio?id=${r.id}` : undefined),
      status: "approved",
      votes: 0,
      isDemo: false,
      createdAt: r.createdAt,
    });
    incCount(bundle, districtId || undefined);
  }
}

function conceptExists(id: string): boolean {
  return staticConcepts.some((c) => c.id === id);
}

/** Supabase `recordings` row (approved, is_demo=false) + embeds → live bundle。 */
export interface DbRecordingRow {
  id: string;
  voice_type: string;
  speaker_name: string | null;
  age_group: string | null;
  gender: string | null;
  occupation: string | null;
  generation: string | null;
  transcript_bn: string | null;
  audio_url: string | null;
  vote_count: number | null;
  created_at: string;
  duration_sec: number | null;
  district_id: string | null;
  concept_id: string | null;
  districts?: { slug: string } | { slug: string }[] | null;
  concepts?: { slug: string } | { slug: string }[] | null;
}

const first = <T,>(x: T | T[] | null | undefined): T | null => (Array.isArray(x) ? (x[0] ?? null) : (x ?? null));

export function mapDbRecordings(rows: DbRecordingRow[], bundle: LiveBundle): void {
  for (const row of rows) {
    const districtSlug = first(row.districts)?.slug ?? "";
    const conceptSlug = first(row.concepts)?.slug ?? "";
    const word = row.transcript_bn || "";
    const voiceType = row.voice_type === "dadi" ? "dadi" : "dada";

    // একই শব্দ/জেলা/ধারণার জন্য একটাই display variant — কণ্ঠগুলো ওটাতেই থাকবে।
    const key = `${conceptSlug}|${districtSlug}|${word}`;
    let variant = bundle.variants.find((v) => `${v.conceptId}|${v.districtId}|${v.wordBn}` === key);
    if (!variant) {
      variant = {
        id: `live-${row.id}`,
        conceptId: conceptSlug,
        wordBn: word || "কণ্ঠ",
        roman: "",
        districtId: districtSlug,
        note: undefined,
        isDemo: false,
      };
      bundle.variants.push(variant);
    }

    bundle.recordings.push({
      id: row.id,
      variantId: variant.id,
      voiceType,
      speakerName: row.speaker_name || "অজ্ঞাত কণ্ঠদাতা",
      ageGroup: (row.age_group as Recording["ageGroup"]) || "elder",
      gender: (row.gender as Recording["gender"]) || "other",
      occupation: row.occupation || "",
      generation: (row.generation as Recording["generation"]) || "grandparent",
      audioUrl: row.audio_url || undefined,
      status: "approved",
      votes: row.vote_count ?? 0,
      isDemo: false,
      createdAt: row.created_at,
    });
    incCount(bundle, districtSlug || undefined);
  }
}

export interface DbConceptRow {
  slug: string;
  title_bn: string;
  title_en: string | null;
  category: string | null;
}

export function mapDbConcepts(rows: DbConceptRow[], bundle: LiveBundle): void {
  for (const row of rows) {
    if (staticConcepts.some((c) => c.id === row.slug)) continue; // static আগেই আছে
    if (bundle.concepts.some((c) => c.id === row.slug)) continue;
    bundle.concepts.push({
      id: row.slug,
      textBn: row.title_bn,
      textEn: row.title_en || "",
      banglish: row.slug,
      category: row.category || "অন্যান্য",
      isDemo: false,
    });
  }
}
