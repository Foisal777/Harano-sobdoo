"use client";
import { useEffect, useMemo, useState } from "react";
import { variants, districtById, districts } from "@/lib/data";
import { speakDemo } from "@/components/VoiceCard";
export default function GamePage() {
  const pool = useMemo(()=>variants.filter(v=>v.isDemo),[]);
  const [round,setRound]=useState(0),[score,setScore]=useState(0),[picked,setPicked]=useState(""),[seed,setSeed]=useState(1);
  useEffect(()=>{ const s=new URLSearchParams(location.search).get("challenge"); if(s) setSeed(parseInt(s)||1); },[]);
  const v = pool[(seed*7+round*3)%pool.length];
  const answer = v.districtId;
  const options = useMemo(()=>{
    const others = districts.filter(d=>d.id!==answer).filter((_,i)=>(i+seed+round)%9===0).slice(0,3).map(d=>d.id);
    return [answer,...others].sort((x,y)=>((x.charCodeAt(0)+seed)%5)-((y.charCodeAt(0)+seed)%5));
  },[answer,seed,round]);
  const challenge = typeof window!=="undefined" ? `${location.origin}/game?challenge=${seed}` : "";
  return <div className="flex flex-col gap-5 max-w-2xl mx-auto">
    <h1 className="serifbn text-3xl">🎲 আন্দাজ করো কোন জেলা</h1>
    <div className="card text-center">
      <p className="opacity-80">রাউন্ড {round+1} · স্কোর {score}</p>
      <p className="serifbn text-5xl my-5">“{v.wordBn}”</p>
      <button className="btn btn-ghost" onClick={()=>speakDemo(v.wordBn,"dada")}>▶ ডেমো কণ্ঠে শুনুন</button>
      <div className="grid grid-cols-2 gap-3 mt-6">
        {options.map(id=>{ const d=districtById(id)!; const state = picked ? (id===answer?"btn-green":id===picked?"":"btn-ghost") : "btn-ghost";
          return <button key={id} className={`btn ${state}`} style={picked&&id===picked&&id!==answer?{background:"#b03a3a",color:"#fff"}:{}}
            onClick={()=>{ if(picked) return; setPicked(id); if(id===answer) setScore(s=>s+10); }}>{d.nameBn}</button>; })}
      </div>
      {picked && <><p className="mt-4" role="status">{picked===answer?"🎉 ঠিক ধরেছেন!":"হলো না — সঠিক উত্তর "+districtById(answer)?.nameBn}</p>
      <button className="btn mt-3" onClick={()=>{setPicked("");setRound(r=>r+1);}}>পরের রাউন্ড</button></>}
    </div>
    <div className="card"><h2 className="serifbn text-xl">বন্ধুকে চ্যালেঞ্জ করুন</h2>
      <p className="break-all opacity-85 mt-2">{challenge}</p>
      <button className="btn btn-ghost mt-3" onClick={()=>navigator.clipboard?.writeText(challenge)}>লিংক কপি করুন</button></div>
  </div>;
}
