"use client";
import { useState } from "react";
import Link from "next/link";
import VoiceCard, { speakDemo } from "@/components/VoiceCard";
import { EmptyState, bn, toast } from "@/components/ui";
import { districts, variants, recordings, concepts, districtById } from "@/lib/data";
function Side({districtId,conceptId}:{districtId:string;conceptId:string}){
  const vs=variants.filter(v=>v.districtId===districtId&&v.conceptId===conceptId);
  const recs=recordings.filter(r=>vs.some(v=>v.id===r.variantId));
  const d=districts.find(x=>x.id===districtId);
  return <div className="flex flex-col gap-3">
    <div className="card text-center">
      <p className="eyebrow">{d?.nameEn}</p>
      <h3 className="serifbn text-3xl">{d?.nameBn}</h3>
      {vs.map(v=><div key={v.id} className="mt-2">
        <p className="serifbn text-3xl">“{v.wordBn}”</p>
        <p className="opacity-70 text-sm">{v.roman}{v.note?` · ${v.note}`:""}{v.endangered?" · ✨ বিপন্ন":""}</p>
      </div>)}
      {vs.length===0&&<p className="opacity-80 mt-2">এই জেলায় এই শব্দের রূপ এখনো জমা পড়েনি।</p>}
      {d&&<Link className="btn btn-ghost btn-sm mt-3" href={`/district/${d.slug}`}>জেলার পেজ →</Link>}
    </div>
    {recs.map(r=><VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)}/>)}
  </div>;
}
export default function ComparePage(){
  const [a,setA]=useState("dhaka"),[b,setB]=useState("sylhet"),[c,setC]=useState("ami-jabo");
  const sel=(v:string,f:(s:string)=>void,label:string)=>(
    <select aria-label={label} value={v} onChange={e=>f(e.target.value)}>
      {districts.map(d=><option key={d.id} value={d.id}>{d.nameBn} ({d.nameEn})</option>)}</select>);
  const va=variants.find(v=>v.districtId===a&&v.conceptId===c);
  const vb=variants.find(v=>v.districtId===b&&v.conceptId===c);
  function both(){
    toast("দুই এলাকার রূপ একে একে বাজছে");
    if(va)setTimeout(()=>speakDemo(va.wordBn,"dada"),0);
    if(vb)setTimeout(()=>speakDemo(vb.wordBn,"dadi"),1200);
  }
  return <div className="flex flex-col gap-6 reveal">
    <div><p className="eyebrow">তুলনা</p><h1 className="serifbn text-3xl sm:text-4xl">⚖️ দুই এলাকার মুখের ভাষা</h1>
    <p className="opacity-85 mt-1">একই ধারণা, দুই জেলা — শব্দ বদলে যায় কতটা?</p></div>
    <div className="card grid md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
      <div><label>প্রথম জেলা</label>{sel(a,setA,"প্রথম জেলা")}</div>
      <button className="btn btn-ghost" aria-label="দুই জেলা অদলবদল করুন"
        onClick={()=>{setA(b);setB(a);}}>⇄ বদলান</button>
      <div><label>দ্বিতীয় জেলা</label>{sel(b,setB,"দ্বিতীয় জেলা")}</div>
      <div className="md:col-span-3"><label>ধারণা</label>
        <select value={c} onChange={e=>setC(e.target.value)}>
          {concepts.map(x=><option key={x.id} value={x.id}>{x.textBn} ({x.textEn})</option>)}</select></div>
    </div>
    <div className="card text-center" aria-live="polite">
      <p className="text-lg">
        <strong>{districtById(a)?.nameBn}</strong>-এ <span className="serifbn text-2xl">“{va?.wordBn??"—"}”</span>
        {"  ·  "}<strong>{districtById(b)?.nameBn}</strong>-এ <span className="serifbn text-2xl">“{vb?.wordBn??"—"}”</span>
      </p>
      <button className="btn btn-green mt-3" onClick={both} disabled={!va&&!vb}>▶ দুটোই শুনুন</button>
      <p className="text-sm opacity-65 mt-2">ডেমো কণ্ঠে শোনানো হচ্ছে · {bn(concepts.length)}টি ধারণা থেকে বাছুন</p>
    </div>
    {a===b?<EmptyState icon="🪞" title="দুই পাশেই একই জেলা" body="তুলনার জন্য আলাদা দুটি জেলা বাছুন।"/>
      :<div className="grid md:grid-cols-2 gap-6"><Side districtId={a} conceptId={c}/><Side districtId={b} conceptId={c}/></div>}
  </div>;
}
