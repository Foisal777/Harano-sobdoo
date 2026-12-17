import Link from "next/link";
import { divisions, districts, districtVoiceCount, variants, recordings } from "@/lib/data";
export default function Leaderboard() {
  const byDistrict=[...districts].map(d=>({d,n:districtVoiceCount(d.id)})).sort((a,b)=>b.n-a.n);
  const byDivision=divisions.map(div=>({div,n:districts.filter(d=>d.divisionId===div.id).reduce((s,d)=>s+districtVoiceCount(d.id),0)})).sort((a,b)=>b.n-a.n);
  const topVoices=[...recordings].sort((a,b)=>b.votes-a.votes).slice(0,5);
  const bn=(n:number)=>n.toLocaleString("bn-BD");
  return <div className="flex flex-col gap-6">
    <h1 className="serifbn text-3xl">🏆 লিডারবোর্ড</h1>
    <section className="card"><h2 className="serifbn text-2xl mb-3">বিভাগ</h2>
      {byDivision.map(({div,n},i)=><p key={div.id} className="py-1">{bn(i+1)}. <span style={{color:div.color}}>●</span> {div.nameBn} — {bn(n)} কণ্ঠ</p>)}</section>
    <section className="card"><h2 className="serifbn text-2xl mb-3">জেলা</h2>
      {byDistrict.slice(0,15).map(({d,n},i)=><p key={d.id} className="py-1">{bn(i+1)}. <Link href={`/district/${d.slug}`}>{d.nameBn}</Link> — {bn(n)} কণ্ঠ {n===0&&"🌑 প্রথম কণ্ঠের অপেক্ষায়"}</p>)}</section>
    <section className="card"><h2 className="serifbn text-2xl mb-3">সবচেয়ে প্রিয় কণ্ঠ (“এটাই বলি”)</h2>
      {topVoices.map(r=>{const v=variants.find(x=>x.id===r.variantId);return <p key={r.id} className="py-1">🗣️ {v?.wordBn} — {r.speakerName} · {bn(r.votes)} ভোট {r.isDemo&&<span className="badge">ডেমো</span>}</p>;})}</section>
  </div>;
}
