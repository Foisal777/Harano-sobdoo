"use client";
import Link from "next/link";
import { use, useMemo, useState } from "react";
import VoiceCard, { speakDemo } from "@/components/VoiceCard";
import BdMap from "@/components/BdMap";
import { EmptyState, SectionHead, bn, toast } from "@/components/ui";
import { conceptById, variants, recordings, districtById } from "@/lib/data";
import { useLiveBundle } from "@/lib/live-client";
export default function ConceptPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=use(params);
  const live=useLiveBundle();
  const c=conceptById(slug)??live.concepts.find(x=>x.id===slug);
  const [voice,setVoice]=useState("all"),[age,setAge]=useState("all"),[gen,setGen]=useState("all"),
        [occ,setOcc]=useState("all"),[sort,setSort]=useState("votes"),[chorusAt,setChorusAt]=useState(-1);
  const vs=useMemo(()=>[...variants,...live.variants].filter(v=>v.conceptId===slug),[slug,live.variants]);
  const recs=[...recordings,...live.recordings].filter(r=>vs.some(v=>v.id===r.variantId)&&r.status==="approved"
    &&(voice==="all"||r.voiceType===voice)&&(age==="all"||r.ageGroup===age)
    &&(gen==="all"||r.generation===gen)&&(occ==="all"||r.occupation===occ))
    .sort((a,b)=>sort==="votes"?b.votes-a.votes:sort==="new"?b.createdAt.localeCompare(a.createdAt):a.speakerName.localeCompare(b.speakerName,"bn"));
  if(!c) return <EmptyState icon="🌑" title="ধারণাটি পাওয়া যায়নি" body="হয়তো শব্দটা এখনো জমা পড়েনি।" href="/record" cta="কণ্ঠ দিন"/>;
  function chorus(){
    if(!vs.length)return; toast("🎶 কোরাস বাজছে — সব এলাকার রূপ একে একে");
    vs.forEach((v,i)=>setTimeout(()=>{setChorusAt(i);
      speakDemo(v.wordBn,i%2?"dadi":"dada",0.82,()=>{if(i===vs.length-1)setChorusAt(-1);});},i*1100));
  }
  const generations=[["grandparent","👴👵 দাদা-দাদি প্রজন্ম"],["parent","🧑 বাবা-মা প্রজন্ম"],["child","🧒 নতুন প্রজন্ম"]] as const;
  return <div className="flex flex-col gap-7 reveal">
    <nav aria-label="পথ" className="text-sm opacity-80"><Link href="/">হোম</Link> › ধারণা › {c.textBn}</nav>
    <div className="card" style={{background:"linear-gradient(140deg,rgba(232,163,61,.18),rgba(63,157,99,.14))"}}>
      <p className="eyebrow">{c.category}{c.isDemo?" · ডেমো ধারণা":""}</p>
      <h1 className="serifbn text-4xl sm:text-5xl mt-1">{c.textBn}</h1>
      <p className="opacity-85 mt-1">{c.textEn} · {c.banglish}</p>
      <div className="flex gap-2 mt-4 flex-wrap" aria-label="আঞ্চলিক রূপসমূহ">
        {vs.map((v,i)=><span key={v.id} className="badge" style={chorusAt===i?{background:"var(--lantern)",color:"#241703"}:{}}>
          {v.wordBn} · {districtById(v.districtId)?.nameBn}{v.endangered?" ✨":""}</span>)}
      </div>
      <p className="mt-3 text-sm opacity-75">{bn(vs.length)}টি রূপ · {bn(recs.length)}টি কণ্ঠ দেখানো হচ্ছে</p>
      <div className="flex gap-3 mt-4 flex-wrap">
        <button className="btn btn-green" onClick={chorus}>🎶 কোরাস — সবাই একসাথে</button>
        <Link className="btn" href="/record">আপনার এলাকার রূপ যোগ করুন</Link>
        <Link className="btn btn-ghost" href="/compare">দুই এলাকা তুলনা</Link>
        <button className="btn btn-ghost" onClick={async()=>{
          const url=location.href;
          try{await navigator.share({title:"হারানো শব্দ",text:`“${c.textBn}” — পাড়ায় পাড়ায় আলাদা শব্দ`,url});}
          catch{await navigator.clipboard?.writeText(url).catch(()=>{});toast("লিংক কপি হয়েছে");}}}>↗ শেয়ার</button>
      </div>
    </div>
    <section className="card" aria-label="ছাঁকনি ও সাজানো">
      <h2 className="serifbn text-xl mb-3">ছাঁকনি ও সাজানো</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <select aria-label="কণ্ঠ" value={voice} onChange={e=>setVoice(e.target.value)}><option value="all">সব কণ্ঠ</option><option value="dada">দাদার কণ্ঠ</option><option value="dadi">দাদির কণ্ঠ</option></select>
        <select aria-label="বয়স" value={age} onChange={e=>setAge(e.target.value)}><option value="all">সব বয়স</option><option value="elder">প্রবীণ</option><option value="middle">মাঝবয়সী</option><option value="young">তরুণ</option><option value="child">শিশু</option></select>
        <select aria-label="প্রজন্ম" value={gen} onChange={e=>setGen(e.target.value)}><option value="all">সব প্রজন্ম</option><option value="grandparent">দাদা-দাদি</option><option value="parent">বাবা-মা</option><option value="child">নতুন</option></select>
        <select aria-label="পেশা" value={occ} onChange={e=>setOcc(e.target.value)}><option value="all">সব পেশা</option>{[...new Set([...recordings,...live.recordings].map(r=>r.occupation))].map(o=><option key={o} value={o}>{o}</option>)}</select>
        <select aria-label="সাজান" value={sort} onChange={e=>setSort(e.target.value)}><option value="votes">ভোট বেশি আগে</option><option value="new">নতুন আগে</option><option value="name">নাম অনুযায়ী</option></select>
      </div>
      {(voice!=="all"||age!=="all"||gen!=="all"||occ!=="all")&&
        <button className="chip mt-3" onClick={()=>{setVoice("all");setAge("all");setGen("all");setOcc("all");}}>✕ সব ছাঁকনি মুছুন</button>}
    </section>
    {recs.length===0
      ? <EmptyState title="এই ছাঁকনিতে কোনো কণ্ঠ নেই" body="ছাঁকনি বদলে দেখুন, অথবা প্রথম কণ্ঠটি দিন।" href="/record"/>
      : generations.map(([g,label])=>{const gr=recs.filter(r=>r.generation===g); if(!gr.length)return null;
          return <section key={g}><SectionHead title={label}/>
            <div className="grid md:grid-cols-2 gap-4">
              {gr.map(r=><VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)}/>)}
            </div></section>;})}
    <section><SectionHead eyebrow="মানচিত্র" title="🧭 শব্দের সীমানা" href="/map" linkLabel="বড় মানচিত্র"/>
      <p className="opacity-85 mb-3">কোথায় এক শব্দ বদলে আরেক শব্দ হয়ে যায় — মানচিত্রে দেখুন।</p><BdMap compact counts={live.counts}/></section>
  </div>;
}
