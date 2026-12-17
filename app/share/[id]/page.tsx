"use client";
import { use, useState } from "react";
import { recordings, variants, districtById, conceptById } from "@/lib/data";
import { useLiveBundle } from "@/lib/live-client";
export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const live = useLiveBundle();
  const r = recordings.find(x=>x.id===id) ?? live.recordings.find(x=>x.id===id);
  const v = r ? (variants.find(x=>x.id===r.variantId) ?? live.variants.find(x=>x.id===r.variantId)) : undefined;
  const [msg,setMsg]=useState("");
  if (!r || !v) return <div className="card">কণ্ঠটি পাওয়া যায়নি।</div>;
  const d = districtById(v.districtId), c = conceptById(v.conceptId);
  const url = typeof window!=="undefined" ? `${location.origin}/share/${r.id}` : "";
  return <div className="flex flex-col items-center gap-5">
    <div className="rounded-3xl p-8 text-center flex flex-col justify-between" style={{width:"min(360px,92vw)",aspectRatio:"9/16",background:"linear-gradient(180deg,#1d2547,#5b3a5e 55%,#274a2e)",boxShadow:"0 24px 60px rgba(0,0,0,.5)"}}>
      <p>🏮 হারানো শব্দ</p>
      <div><p className="text-6xl">{r.voiceType==="dada"?"👴":"👵"}</p>
      <p className="serifbn text-5xl mt-4">“{v.wordBn}”</p>
      <p className="mt-3 opacity-90">{c?.textBn} · {d?.nameBn}</p>
      <p className="opacity-75 text-sm">{r.speakerName}{r.isDemo?" · ডেমো কণ্ঠ":""}</p></div>
      <p className="text-sm opacity-80">FS Foisal Studios</p>
    </div>
    <div className="flex gap-3 flex-wrap justify-center">
      <button className="btn" onClick={async()=>{ try{ await navigator.share({title:"হারানো শব্দ",text:`“${v.wordBn}” — ${d?.nameBn}`,url}); }catch{ await navigator.clipboard?.writeText(url); setMsg("লিংক কপি হয়েছে"); } }}>শেয়ার করুন</button>
      <button className="btn btn-ghost" onClick={async()=>{ await navigator.clipboard?.writeText(url); setMsg("ডিপ লিংক কপি হয়েছে: "+url); }}>ডিপ লিংক কপি</button>
    </div>
    {msg && <p role="status" className="break-all">{msg}</p>}
    <p className="opacity-70 text-sm">উপরে 9:16 শেয়ার কার্ড; লিংক শেয়ার করলে OG প্রিভিউতে শব্দ ও জেলা দেখাবে।</p>
  </div>;
}
