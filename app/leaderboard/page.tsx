import Link from "next/link";
import { bn } from "@/lib/format";
import { SectionHead } from "@/components/ui";
import { divisions, districts, districtVoiceCount, variants, recordings } from "@/lib/data";
import UserLeaderboard from "@/components/UserLeaderboard";
import { loadLiveBundle } from "@/lib/live-server";

export const revalidate = 30;

export default async function Leaderboard(){
  const live=await loadLiveBundle();
  const countOf=(id:string)=>districtVoiceCount(id)+(live.counts[id]??0);
  const allVariants=[...variants,...live.variants];
  const allRecordings=[...recordings,...live.recordings];
  const byDistrict=[...districts].map(d=>({d,n:countOf(d.id)})).sort((a,b)=>b.n-a.n);
  const byDivision=divisions.map(div=>({div,n:districts.filter(d=>d.divisionId===div.id)
    .reduce((s,d)=>s+countOf(d.id),0)})).sort((a,b)=>b.n-a.n);
  const topVoices=[...allRecordings].sort((a,b)=>b.votes-a.votes).slice(0,5);
  const podium=[byDistrict[1],byDistrict[0],byDistrict[2]].filter(Boolean);
  const medals=["🥈","🥇","🥉"];
  const maxDiv=Math.max(1,...byDivision.map(x=>x.n));
  const maxDist=Math.max(1,...byDistrict.map(x=>x.n));
  return <div className="flex flex-col gap-7 reveal">
    <div><p className="eyebrow">সম্মাননা</p><h1 className="serifbn text-3xl sm:text-4xl">🏆 লিডারবোর্ড</h1>
    <p className="opacity-85 mt-1">কোন এলাকার কণ্ঠ সবচেয়ে বেশি জ্বলছে (ডেমো তথ্যসহ)। Google login করা মানুষের নামও এখানেই ওঠে।</p></div>
    <UserLeaderboard/>
    <section aria-label="সেরা তিন জেলা">
      <div className="grid grid-cols-3 gap-3 items-end">
        {podium.map(({d,n},i)=><Link key={d.id} href={`/district/${d.slug}`}
          className={`card card-hover text-center no-underline ${i===1?"podium-1":""}`}
          style={{color:"var(--cream)",paddingTop:i===1?30:20}}>
          <p className="text-4xl" aria-hidden>{medals[i]}</p>
          <h2 className="serifbn text-xl mt-1">{d.nameBn}</h2>
          <p className="opacity-75 text-sm">{bn(n)} কণ্ঠ</p>
        </Link>)}
      </div>
    </section>
    <section className="card"><SectionHead title="বিভাগ"/>
      {byDivision.map(({div,n},i)=><div key={div.id} className="bar-row">
        <span>{bn(i+1)}. <span style={{color:div.color}} aria-hidden>●</span> {div.nameBn}</span>
        <span className="bar-track"><span className="bar-fill" style={{display:"block",width:(n/maxDiv*100)+"%"}}/></span>
        <span className="text-right">{bn(n)}</span></div>)}
    </section>
    <section className="card"><SectionHead title="জেলা" href="/map" linkLabel="মানচিত্র"/>
      {byDistrict.slice(0,15).map(({d,n},i)=><div key={d.id} className="bar-row">
        <span>{bn(i+1)}. <Link href={`/district/${d.slug}`}>{d.nameBn}</Link></span>
        <span className="bar-track"><span className="bar-fill" style={{display:"block",width:(n/maxDist*100)+"%"}}/></span>
        <span className="text-right">{n===0?"🌑":bn(n)}</span></div>)}
      <p className="text-sm opacity-70 mt-3">🌑 = এখনো প্রথম কণ্ঠের অপেক্ষায়। <Link href="/record">আলো জ্বালান →</Link></p>
    </section>
    <section className="card"><SectionHead title="সবচেয়ে প্রিয় কণ্ঠ (“এটাই বলি”)"/>
      {topVoices.map((r,i)=>{const v=allVariants.find(x=>x.id===r.variantId);
        return <p key={r.id} className="py-2 flex flex-wrap gap-2 items-center" style={{borderTop:i?"1px solid rgba(246,236,217,.12)":"none"}}>
          <span>{["🥇","🥈","🥉","৪.","৫."][i]}</span>
          <Link href={`/share/${r.id}`} className="serifbn text-lg">“{v?.wordBn}”</Link>
          <span className="opacity-80">{r.speakerName}</span>
          <span className="badge ml-auto">♥ {bn(r.votes)} ভোট</span>
          {r.isDemo&&<span className="badge">ডেমো</span>}</p>;})}
    </section>
  </div>;
}
