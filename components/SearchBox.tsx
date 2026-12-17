"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { searchAll, districtById, concepts, districts } from "@/lib/data";
import { bn } from "@/components/ui";
type Filter="all"|"concepts"|"variants"|"districts";
const suggestions=["আমি যাবো","pani","ফানি","Sylhet","পোলা","অহন"];
export default function SearchBox(){
  const [q,setQ]=useState(""); const [filter,setFilter]=useState<Filter>("all");
  const [open,setOpen]=useState(false); const inputRef=useRef<HTMLInputElement>(null);
  const r=useMemo(()=>searchAll(q),[q]);
  const total=r.concepts.length+r.variants.length+r.districts.length;
  const show=(f:Filter)=>filter==="all"||filter===f;
  return <div className="relative">
    <label htmlFor="hs-search">শব্দ খুঁজুন — বাংলা, English বা Banglish</label>
    <div className="flex gap-2">
      <input id="hs-search" ref={inputRef} value={q} role="combobox" aria-expanded={open&&!!q.trim()}
        aria-controls="hs-search-results" autoComplete="off"
        onChange={e=>{setQ(e.target.value);setOpen(true);}} onFocus={()=>setOpen(true)}
        onKeyDown={e=>{if(e.key==="Escape"){setQ("");setOpen(false);} }}
        placeholder="যেমন: আমি যাবো / pani / Sylhet" />
      {q&&<button className="btn btn-ghost" aria-label="খোঁজ মুছুন" onClick={()=>{setQ("");inputRef.current?.focus();}}>✕</button>}
    </div>
    {!q.trim()&&<div className="flex gap-2 mt-3 flex-wrap" aria-label="জনপ্রিয় খোঁজ">
      {suggestions.map(s=><button key={s} className="chip" onClick={()=>{setQ(s);setOpen(true);}}>{s}</button>)}
    </div>}
    {open&&q.trim()&&<div id="hs-search-results" className="card mt-3" aria-live="polite">
      <div className="flex gap-2 flex-wrap mb-3" role="group" aria-label="ফলাফলের ধরন">
        {([["all",`সব (${bn(total)})`],["concepts",`ধারণা (${bn(r.concepts.length)})`],
          ["variants",`আঞ্চলিক রূপ (${bn(r.variants.length)})`],["districts",`জেলা (${bn(r.districts.length)})`]] as [Filter,string][])
          .map(([f,label])=><button key={f} className="chip" aria-pressed={filter===f} onClick={()=>setFilter(f)}>{label}</button>)}
      </div>
      {total===0&&<div className="empty-state"><p className="text-4xl" aria-hidden>🌑</p>
        <p className="mt-2">“{q}” পাওয়া যায়নি। এই শব্দটা হয়তো আপনার পাড়াতেই বেঁচে আছে।</p>
        <Link href="/record" className="btn mt-3">প্রথম কণ্ঠটি আপনিই দিন →</Link></div>}
      {show("concepts")&&r.concepts.map(c=><p key={c.id} className="py-1.5">
        <Link href={`/concept/${c.id}`}>📖 <strong>{c.textBn}</strong> <span className="opacity-70">({c.textEn} · {c.category})</span></Link></p>)}
      {show("variants")&&r.variants.map(v=><p key={v.id} className="py-1.5">
        <Link href={`/concept/${v.conceptId}`}>🗣️ <strong>{v.wordBn}</strong>
        <span className="opacity-70"> — {districtById(v.districtId)?.nameBn}{v.endangered?" · ✨ বিপন্ন":""}</span></Link></p>)}
      {show("districts")&&r.districts.map(d=><p key={d.id} className="py-1.5">
        <Link href={`/district/${d.slug}`}>📍 <strong>{d.nameBn}</strong> <span className="opacity-70">({d.nameEn})</span></Link></p>)}
      <p className="text-sm opacity-60 mt-3">মোট {bn(concepts.length)} ধারণা · {bn(districts.length)} জেলায় খোঁজা হচ্ছে (ডেমো তথ্যসহ)</p>
    </div>}
  </div>;
}
