"use client";
import { useState } from "react";
import VoiceCard from "@/components/VoiceCard";
import { districts, variants, recordings, concepts } from "@/lib/data";
function Side({ districtId, conceptId }: { districtId: string; conceptId: string }) {
  const vs = variants.filter(v => v.districtId === districtId && v.conceptId === conceptId);
  const recs = recordings.filter(r => vs.some(v=>v.id===r.variantId));
  const d = districts.find(x=>x.id===districtId);
  return <div className="flex flex-col gap-3"><h3 className="serifbn text-2xl">{d?.nameBn}</h3>
    {vs.map(v=><p key={v.id} className="text-xl">🗣️ {v.wordBn} <span className="opacity-70 text-sm">{v.note}</span></p>)}
    {vs.length===0 && <p className="card">এই জেলায় এই শব্দের রূপ এখনো জমা পড়েনি।</p>}
    {recs.map(r=><VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)} />)}</div>;
}
export default function ComparePage() {
  const [a,setA]=useState("dhaka"),[b,setB]=useState("sylhet"),[c,setC]=useState("ami-jabo");
  const sel=(v:string,f:(s:string)=>void,label:string)=>(<select aria-label={label} value={v} onChange={e=>f(e.target.value)}>{districts.map(d=><option key={d.id} value={d.id}>{d.nameBn}</option>)}</select>);
  return <div className="flex flex-col gap-5">
    <h1 className="serifbn text-3xl">⚖️ দুই এলাকার তুলনা</h1>
    <div className="card grid md:grid-cols-3 gap-3">
      <div><label>ধারণা</label><select value={c} onChange={e=>setC(e.target.value)}>{concepts.map(x=><option key={x.id} value={x.id}>{x.textBn}</option>)}</select></div>
      <div><label>প্রথম জেলা/থানা</label>{sel(a,setA,"প্রথম")}</div>
      <div><label>দ্বিতীয় জেলা/থানা</label>{sel(b,setB,"দ্বিতীয়")}</div>
    </div>
    <div className="grid md:grid-cols-2 gap-6"><Side districtId={a} conceptId={c}/><Side districtId={b} conceptId={c}/></div>
  </div>;
}
