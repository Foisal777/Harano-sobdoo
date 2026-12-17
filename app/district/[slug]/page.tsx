import Link from "next/link";
import { bn } from "@/lib/format";
import { notFound } from "next/navigation";
import VoiceCard from "@/components/VoiceCard";
import DistrictWeather from "@/components/DistrictWeather";
import { EmptyState, ProgressBar, SectionHead, Stat } from "@/components/ui";
import { districtBySlug, divisionById, variants, recordings, upazilas, thanas, districtVoiceCount, districts } from "@/lib/data";
import { loadLiveBundle } from "@/lib/live-server";
const terrainBn:Record<string,string>={haor:"হাওর","tea-garden":"চা বাগান",hills:"পাহাড়",char:"চর",coast:"উপকূল",
sundarbans:"সুন্দরবন",river:"নদী",city:"শহর",paddy:"ধানক্ষেত",barind:"বরেন্দ্র",village:"গ্রাম","old-town":"পুরনো শহর"};
export const revalidate = 30;
export default async function DistrictPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const d=districtBySlug(slug); if(!d)notFound();
  const live=await loadLiveBundle();
  const allVariants=[...variants,...live.variants];
  const vs=allVariants.filter(v=>v.districtId===d.id);
  const recs=[...recordings,...live.recordings].filter(r=>vs.some(v=>v.id===r.variantId)&&r.status==="approved")
    .sort((a,b)=>b.votes-a.votes);
  const count=districtVoiceCount(d.id)+(live.counts[d.id]??0);
  const ranked=[...districts].map(x=>({id:x.id,n:districtVoiceCount(x.id)+(live.counts[x.id]??0)})).sort((a,b)=>b.n-a.n);
  const rank=ranked.findIndex(x=>x.id===d.id)+1;
  const treeSize=Math.min(130,40+count*10);
  const topWords=[...vs].sort((a,b)=>
    recs.filter(r=>r.variantId===b.id).reduce((s,r)=>s+r.votes,0)-
    recs.filter(r=>r.variantId===a.id).reduce((s,r)=>s+r.votes,0)).slice(0,5);
  return <div className="flex flex-col gap-7 reveal">
    <nav aria-label="পথ" className="text-sm opacity-80">
      <Link href="/map">← মানচিত্র</Link> · {divisionById(d.divisionId)?.nameBn} বিভাগ › {d.nameBn}</nav>
    <div className="card flex flex-wrap gap-6 items-center"
      style={{background:"linear-gradient(140deg,rgba(63,157,99,.2),rgba(232,163,61,.12))"}}>
      <div className="text-center">
        <div style={{fontSize:treeSize,lineHeight:1}} className="floaty" aria-hidden>🌳</div>
        <p className="text-sm opacity-75 mt-1">জেলার বটগাছ</p>
      </div>
      <div className="flex-1 min-w-[240px]">
        <p className="eyebrow">{divisionById(d.divisionId)?.nameBn} বিভাগ · {terrainBn[d.terrain]??d.terrain}</p>
        <h1 className="serifbn text-4xl sm:text-5xl mt-1">{d.nameBn}</h1>
        <p className="opacity-80">{d.nameEn} · কণ্ঠে জেলা র‍্যাংক #{bn(rank)}</p>
        <p className="flex gap-2 mt-3 flex-wrap">
          <DistrictWeather lat={d.lat} lng={d.lng}/>
          <span className="badge">{bn(count)}টি কণ্ঠ</span>
          <span className="badge">{bn(vs.length)}টি আঞ্চলিক রূপ</span>
          {count===0&&<span className="badge">🌑 প্রথম কণ্ঠের অপেক্ষায়</span>}
        </p>
        <div className="mt-4 max-w-md">
          <ProgressBar value={count} max={Math.max(10,ranked[0]?.n??10)} label="বটগাছের বৃদ্ধি"/>
        </div>
        {count===0
          ?<p className="mt-3">🌑 এই জেলা এখনো অন্ধকার। প্রথম কণ্ঠ দিয়ে আলো জ্বালান।</p>
          :<p className="mt-3">🏮 বটগাছ বড় হচ্ছে — আরও কণ্ঠ দিলে আরও ছায়া।</p>}
        <div className="flex gap-3 mt-4 flex-wrap">
          <Link className="btn" href={`/courtyard/${d.slug}`}>🏮 উঠানে যান — দাদা-দাদির কাছে</Link>
          <Link className="btn btn-ghost" href="/record">এই জেলার কণ্ঠ দিন</Link>
          <Link className="btn btn-ghost" href="/compare">অন্য জেলার সঙ্গে তুলনা</Link>
        </div>
      </div>
    </div>
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="জেলার হিসাব">
      <Stat icon="🎙️" value={count} label="কণ্ঠ"/>
      <Stat icon="🗣️" value={vs.length} label="আঞ্চলিক রূপ"/>
      <Stat icon="🏆" value={"#"+bn(rank)} label="জেলা র‍্যাংক"/>
      <Stat icon="♥" value={recs.reduce((s,r)=>s+r.votes,0)} label="মোট ভোট"/>
    </section>
    {topWords.length>0&&<section>
      <SectionHead eyebrow="শীর্ষ শব্দ" title={`⭐ ${d.nameBn}-এর নিজের শব্দ`}/>
      <div className="flex gap-2 flex-wrap">
        {topWords.map(v=><Link key={v.id} href={`/concept/${v.conceptId}`} className="chip no-underline">
          {v.wordBn}{v.endangered?" ✨":""}</Link>)}
      </div>
    </section>}
    <section className="grid md:grid-cols-2 gap-4">
      <div className="card"><h2 className="serifbn text-xl mb-2">উপজেলা</h2>
        {upazilas.filter(u=>u.districtId===d.id).map(u=><p key={u.id} className="py-1">• {u.nameBn} <span className="opacity-70">({u.nameEn})</span></p>)}
        {!upazilas.some(u=>u.districtId===d.id)&&<p className="opacity-75">তালিকা অ্যাডমিন থেকে যোগ করা যাবে (SQL seed-এ পূর্ণ তালিকা)।</p>}</div>
      <div className="card"><h2 className="serifbn text-xl mb-2">থানা <span className="text-sm opacity-70">(উপজেলা থেকে আলাদা)</span></h2>
        {thanas.filter(t=>t.districtId===d.id).map(t=><p key={t.id} className="py-1">• {t.nameBn} <span className="opacity-70">({t.nameEn}) — {t.kind==="metropolitan"?"মহানগর":"পুলিশ"} থানা</span></p>)}
        {!thanas.some(t=>t.districtId===d.id)&&<p className="opacity-75">থানার তালিকা অ্যাডমিন থেকে যোগ করা যাবে।</p>}</div>
    </section>
    <section>
      <SectionHead eyebrow="কণ্ঠ" title={`🗣️ ${d.nameBn}-এর কণ্ঠ`}/>
      {recs.length===0
        ?<EmptyState icon="🌑" title="এখনো কোনো কণ্ঠ নেই" body="প্রথম কণ্ঠদাতার নামে এই জেলা জ্বলে উঠবে।" href="/record" cta="প্রথম কণ্ঠ দিন"/>
        :<div className="grid md:grid-cols-2 gap-4">{recs.map(r=><VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)}/>)}</div>}
    </section>
  </div>;
}
