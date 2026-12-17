import Link from "next/link";
import { notFound } from "next/navigation";
import VoiceCard from "@/components/VoiceCard";
import { districtBySlug, divisionById, variants, recordings, upazilas, thanas, districtVoiceCount } from "@/lib/data";
export default async function DistrictPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = districtBySlug(slug); if (!d) notFound();
  const vs = variants.filter(v => v.districtId === d.id);
  const recs = recordings.filter(r => vs.some(v => v.id === r.variantId) && r.status === "approved");
  const count = districtVoiceCount(d.id);
  const treeSize = Math.min(120, 34 + count * 9);
  return (
    <div className="flex flex-col gap-6">
      <p><Link href="/map">← মানচিত্র</Link> · {divisionById(d.divisionId)?.nameBn} বিভাগ</p>
      <div className="card flex flex-wrap gap-6 items-center">
        <div style={{fontSize:treeSize,lineHeight:1}} aria-hidden>🌳</div>
        <div>
          <h1 className="serifbn text-4xl">{d.nameBn}</h1>
          <p className="opacity-80">{d.nameEn} · ভূমি: {d.terrain} · {count}টি কণ্ঠ</p>
          {count === 0
            ? <p className="mt-2">🌑 এই জেলা এখনো অন্ধকার। <Link href="/record">প্রথম কণ্ঠ দিয়ে আলো জ্বালান →</Link></p>
            : <p className="mt-2">🏮 বটগাছ বড় হচ্ছে — আরও কণ্ঠ দিলে আরও ছায়া।</p>}
          <div className="flex gap-3 mt-4 flex-wrap">
            <Link className="btn" href={`/courtyard/${d.slug}`}>উঠানে ঢুকুন</Link>
            <Link className="btn btn-ghost" href="/record">এই জেলার কণ্ঠ দিন</Link>
          </div>
        </div>
      </div>
      <section className="grid md:grid-cols-2 gap-4">
        <div className="card"><h2 className="serifbn text-xl">উপজেলা</h2>
          {upazilas.filter(u=>u.districtId===d.id).map(u=><p key={u.id}>• {u.nameBn} ({u.nameEn})</p>) || null}
          {!upazilas.some(u=>u.districtId===d.id) && <p className="opacity-75">তালিকা অ্যাডমিন থেকে যোগ করা যাবে (SQL seed-এ পূর্ণ তালিকা)।</p>}</div>
        <div className="card"><h2 className="serifbn text-xl">থানা (উপজেলা থেকে আলাদা)</h2>
          {thanas.filter(t=>t.districtId===d.id).map(t=><p key={t.id}>• {t.nameBn} ({t.nameEn}) — {t.kind==="metropolitan"?"মহানগর":"পুলিশ"} থানা</p>)}
          {!thanas.some(t=>t.districtId===d.id) && <p className="opacity-75">থানার তালিকা অ্যাডমিন থেকে যোগ করা যাবে।</p>}</div>
      </section>
      <section>
        <h2 className="serifbn text-2xl mb-3">🗣️ এই জেলার কণ্ঠ</h2>
        {recs.length === 0 && <p className="card">এখনো কোনো কণ্ঠ নেই। প্রথমটি আপনার হোক।</p>}
        <div className="grid md:grid-cols-2 gap-4">{recs.map(r => <VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)} />)}</div>
      </section>
    </div>
  );
}
