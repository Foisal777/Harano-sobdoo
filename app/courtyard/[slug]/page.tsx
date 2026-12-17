import Link from "next/link";
import { notFound } from "next/navigation";
import Courtyard from "@/components/Courtyard";
import { districtBySlug, variants, recordings } from "@/lib/data";
import { loadLiveBundle } from "@/lib/live-server";

export const revalidate = 30;

export default async function CourtyardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = districtBySlug(slug); if (!d) notFound();
  const live = await loadLiveBundle();
  const vs = [...variants, ...live.variants].filter(v => v.districtId === d.id);
  const recs = [...recordings, ...live.recordings].filter(r => vs.some(v => v.id === r.variantId) && r.status === "approved");
  return <div className="flex flex-col gap-5">
    <p><Link href={`/district/${d.slug}`}>← {d.nameBn}</Link></p>
    <h1 className="serifbn text-3xl">🏮 {d.nameBn}-এর উঠান</h1>
    <p className="opacity-85">দাদা-দাদির পাশে বসুন। ট্যাপ করলেই কণ্ঠ বাজবে — কাছে গেলে জোরে, দূরে গেলে আস্তে।</p>
    <div className="panel-light"><Courtyard district={d} variant={vs[0]} variants={vs} recordings={recs} /></div>
    {recs.length === 0 && <div className="card">এই উঠান এখনো নীরব। <Link href="/record">প্রথম কণ্ঠটি দিন →</Link></div>}
  </div>;
}
