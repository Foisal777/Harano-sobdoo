import Link from "next/link";
import VillageHero from "@/components/VillageHero";
import SearchBox from "@/components/SearchBox";
import BdMap from "@/components/BdMap";
import VoiceCard from "@/components/VoiceCard";
import { bn } from "@/lib/format";
import { DemoNotice } from "@/components/Chrome";
import { SectionHead, Stat, EmptyState } from "@/components/ui";
import { concepts, variants, recordings, districts, divisions, districtVoiceCount } from "@/lib/data";
import { loadLiveBundle } from "@/lib/live-server";

export const revalidate = 60;

export default async function Home(){
  const live = await loadLiveBundle();

  // static + live একসাথে
  const allVariants = [...variants, ...live.variants];
  const allRecordings = [...recordings, ...live.recordings];
  const allConcepts = [...concepts, ...live.concepts];
  const countOf = (id: string) => districtVoiceCount(id) + (live.counts[id] ?? 0);

  const lit=districts.filter(d=>countOf(d.id)>0);
  const dark=districts.filter(d=>countOf(d.id)===0);
  const endangered=variants.filter(v=>v.endangered);
  const approved=allRecordings.filter(r=>r.status==="approved");
  const trending=[...approved].sort((a,b)=>b.votes-a.votes).slice(0,4);
  const recent=[...approved].slice(-4).reverse();
  const totalVotes=allRecordings.reduce((s,r)=>s+r.votes,0);
  const findVariant=(id:string)=>allVariants.find(v=>v.id===id);

  return <div className="flex flex-col gap-10 reveal">
    <section className="relative">
      <VillageHero/>
      <div className="card -mt-10 mx-2 sm:mx-8 relative" style={{boxShadow:"var(--shadow)"}}>
        <p className="eyebrow">বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ</p>
        <h1 className="serifbn text-4xl sm:text-6xl mt-1">হারানো শব্দ</h1>
        <p className="mt-3 text-lg opacity-90 max-w-2xl">একই কথা, পাড়ায় পাড়ায় আলাদা শব্দ — দাদা-দাদির কণ্ঠে বাঁচিয়ে রাখি বাংলাদেশের মুখের ভাষা। লগইন ছাড়াই শুনুন, রেকর্ড করুন, ভোট দিন।</p>
        <div className="flex gap-3 mt-5 flex-wrap">
          <Link className="btn" href="/courtyard/sylhet">🏮 উঠানে যান — দাদা-দাদির কাছে</Link>
          <Link className="btn btn-ghost" href="/record">🎙️ কণ্ঠ দিন</Link>
          <Link className="btn btn-green" href="/map">🗺️ মানচিত্রে ঘুরুন</Link>
          <Link className="btn btn-ghost" href="/game">🎲 আন্দাজ করো কোন জেলা</Link>
        </div>
        <div className="mt-5"><SearchBox/></div>
      </div>
    </section>
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="আর্কাইভের হিসাব">
      <Stat icon="🗺️" value={divisions.length} label="বিভাগ"/>
      <Stat icon="📍" value={districts.length} label="জেলা"/>
      <Stat icon="🏮" value={lit.length} label="জেলায় কণ্ঠ জ্বলছে"/>
      <Stat icon="♥" value={totalVotes} label="“এটাই বলি” ভোট (ডেমোসহ)"/>
    </section>
    <DemoNotice/>
    <section>
      <SectionHead eyebrow="মানচিত্র" title="🗺️ কণ্ঠের মানচিত্র" href="/map" linkLabel="বড় মানচিত্র"/>
      <BdMap counts={live.counts}/>
    </section>
    <section>
      <SectionHead eyebrow="বিভাগ ধরে ঢুকুন" title="🌾 আট বিভাগ, আট রকম মুখের ভাষা"/>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {divisions.map(div=>{const ds=districts.filter(d=>d.divisionId===div.id);
          const voices=ds.reduce((s,d)=>s+countOf(d.id),0);
          return <Link key={div.id} href="/map" className="card card-hover no-underline" style={{color:"var(--cream)",borderTop:`5px solid ${div.color}`}}>
            <h3 className="serifbn text-xl">{div.nameBn}</h3>
            <p className="opacity-75 text-sm">{div.nameEn}</p>
            <p className="mt-2 text-sm">{bn(ds.length)} জেলা · {bn(voices)} কণ্ঠ</p>
          </Link>;})}
      </div>
    </section>
    <section>
      <SectionHead eyebrow="ধারণা" title="📖 শব্দের ধারণা"/>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allConcepts.map(c=>{const vs=allVariants.filter(v=>v.conceptId===c.id);
          return <Link key={c.id} href={`/concept/${c.id}`} className="card card-hover no-underline" style={{color:"var(--cream)"}}>
            <p className="eyebrow">{c.category}</p>
            <h3 className="serifbn text-[26px] mt-1">{c.textBn}</h3>
            <p className="opacity-75">{c.textEn} · {c.banglish}</p>
            <p className="mt-2 flex gap-1.5 flex-wrap">{vs.map(v=><span key={v.id} className="badge">{v.wordBn}</span>)}</p>
            <p className="mt-3 text-sm opacity-70">{bn(vs.length)}টি আঞ্চলিক রূপ {c.isDemo&&"· ডেমো"}</p>
          </Link>;})}
      </div>
    </section>
    <section>
      <SectionHead eyebrow="বিপন্ন" title="✨ বিপন্ন শব্দ — জোনাকির মতো জ্বলছে"/>
      <div className="carousel" aria-label="বিপন্ন শব্দের কণ্ঠ">
        {recordings.filter(r=>endangered.some(v=>v.id===r.variantId)).map(r=>
          <VoiceCard key={r.id} recording={r} variant={findVariant(r.variantId)}/>)}
      </div>
    </section>
    <section>
      <SectionHead eyebrow="জনপ্রিয়" title="🔥 সবচেয়ে প্রিয় কণ্ঠ" href="/leaderboard" linkLabel="লিডারবোর্ড"/>
      <div className="grid md:grid-cols-2 gap-4">
        {trending.map(r=><VoiceCard key={r.id} recording={r} variant={findVariant(r.variantId)}/>)}
      </div>
    </section>
    <section className="card">
      <SectionHead eyebrow="কীভাবে কাজ করে" title="🏮 তিন ধাপে আপনার পাড়ার শব্দ বাঁচান"/>
      <div className="grid md:grid-cols-3 gap-4">
        {[["১","কার্ড বাছুন","ছেলে: দাদার কণ্ঠ, নাকি মেয়ে: দাদির কণ্ঠ — আগে ঠিক করুন কার মুখে শোনা যাবে।"],
          ["২","রেকর্ড করুন","৬০ সেকেন্ড পর্যন্ত, লগইন ছাড়াই। সম্মতি দিয়ে পাঠান, মুছে ফেলার কোড পাবেন।"],
          ["৩","উঠানে শুনুন","যাচাই শেষে জেলার উঠানে দাদা-দাদির মুখে, মানচিত্রে আলো জ্বলে উঠবে।"]]
          .map(([n,t,b])=><div key={n} className="card card-hover">
            <p className="stat-num" style={{color:"var(--lantern)"}}>{n}</p>
            <h3 className="serifbn text-xl mt-1">{t}</h3><p className="opacity-85 mt-1">{b}</p></div>)}
      </div>
    </section>
    <section>
      <SectionHead eyebrow="সাম্প্রতিক" title="🕯️ উঠানে নতুন কণ্ঠ"/>
      <div className="grid md:grid-cols-2 gap-4">
        {recent.map(r=><VoiceCard key={r.id} recording={r} variant={findVariant(r.variantId)}/>)}
      </div>
    </section>
    <section className="card" style={{background:"linear-gradient(140deg,rgba(63,157,99,.22),rgba(232,163,61,.14))"}}>
      <h2 className="serifbn text-[26px]">🌳 বটগাছ আর প্রথম কণ্ঠ</h2>
      <p className="mt-2 opacity-90 max-w-2xl">প্রতিটি জেলার বটগাছ বড় হয় কণ্ঠ জমলে। এখনো {bn(dark.length)}টি জেলা অন্ধকার — প্রথম কণ্ঠদাতার নামে জ্বলে ওঠে। আপনার জেলা অন্ধকার হলে প্রথম আলোটা আপনিই জ্বালান।</p>
      <div className="flex gap-2 mt-4 flex-wrap">
        {dark.slice(0,8).map(d=><Link key={d.id} href={`/district/${d.slug}`} className="chip no-underline">🌑 {d.nameBn}</Link>)}
      </div>
      <Link className="btn mt-5" href="/record">প্রথম কণ্ঠ দিন</Link>
    </section>
    {allConcepts.length===0&&<EmptyState title="এখনো কোনো শব্দ নেই" href="/record"/>}
  </div>;
}
