"use client";
import { useEffect, useMemo, useState } from "react";
import { variants, districtById, districts } from "@/lib/data";
import { speakDemo } from "@/components/VoiceCard";
import { ProgressBar, bn, toast } from "@/components/ui";
const TOTAL=10;
export default function GamePage(){
  const pool=useMemo(()=>variants.filter(v=>v.isDemo),[]);
  const [round,setRound]=useState(0),[score,setScore]=useState(0),[streak,setStreak]=useState(0),
        [best,setBest]=useState(0),[picked,setPicked]=useState(""),[seed,setSeed]=useState(1),[done,setDone]=useState(false);
  useEffect(()=>{const s=new URLSearchParams(location.search).get("challenge");if(s)setSeed(parseInt(s)||1);
    setBest(Number(localStorage.getItem("hs-game-best")||0));},[]);
  const v=pool[(seed*7+round*3)%pool.length]; const answer=v.districtId;
  const options=useMemo(()=>{
    const others=districts.filter(d=>d.id!==answer).filter((_,i)=>(i+seed+round)%9===0).slice(0,3).map(d=>d.id);
    return [answer,...others].sort((x,y)=>((x.charCodeAt(0)+seed)%5)-((y.charCodeAt(0)+seed)%5));
  },[answer,seed,round]);
  const challenge=typeof window!=="undefined"?`${location.origin}/game?challenge=${seed}`:"";
  function pick(id:string){
    if(picked||done)return; setPicked(id);
    if(id===answer){const gain=10+Math.min(streak*2,10);setScore(s=>s+gain);setStreak(s=>s+1);toast(`🎉 ঠিক! +${bn(gain)} পয়েন্ট`);}
    else{setStreak(0);toast("হলো না — পরেরটায় হবে");}
  }
  function next(){
    if(round+1>=TOTAL){setDone(true);
      if(score>best){localStorage.setItem("hs-game-best",String(score));setBest(score);}
      // Google login থাকলে স্কোর leaderboard পয়েন্টে save হবে; guest-এরটা শুধু browser-এ।
      fetch("/api/game-score",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({score})})
        .then(r=>r.json()).then(j=>{if(j.saved)toast("⭐ স্কোর leaderboard-এ save হয়েছে");}).catch(()=>{});
      return;}
    setPicked("");setRound(r=>r+1);
  }
  function restart(){setRound(0);setScore(0);setStreak(0);setPicked("");setDone(false);setSeed(s=>s+1);}
  return <div className="flex flex-col gap-5 max-w-2xl mx-auto reveal">
    <div><p className="eyebrow">খেলা</p><h1 className="serifbn text-3xl sm:text-4xl">🎲 আন্দাজ করো কোন জেলা</h1>
    <p className="opacity-85 mt-1">শব্দ শুনে বলুন — কোন জেলার মুখের ভাষা?</p></div>
    <div className="grid grid-cols-3 gap-3 text-center">
      <div className="card"><p className="stat-num">{bn(score)}</p><p className="text-sm opacity-75">স্কোর</p></div>
      <div className="card"><p className="stat-num">🔥{bn(streak)}</p><p className="text-sm opacity-75">টানা ঠিক (streak)</p></div>
      <div className="card"><p className="stat-num">{bn(best)}</p><p className="text-sm opacity-75">সেরা স্কোর</p></div>
    </div>
    <ProgressBar value={done?TOTAL:round+(picked?1:0)} max={TOTAL} label={`রাউন্ড ${bn(Math.min(round+1,TOTAL))} / ${bn(TOTAL)}`}/>
    {done
      ?<div className="card text-center py-10">
        <p className="text-6xl" aria-hidden>{score>=80?"🏆":score>=50?"🌾":"🏮"}</p>
        <h2 className="serifbn text-3xl mt-3">খেলা শেষ! স্কোর {bn(score)}</h2>
        <p className="opacity-85 mt-2">{score>=80?"আপনি তো পাড়ার ভাষা চেনেন দাদার মতো!":score>=50?"বেশ ভালো — আরেকটু ঘুরলেই সব চেনা হয়ে যাবে।":"মানচিত্রে ঘুরে আবার চেষ্টা করুন।"}</p>
        <div className="flex gap-3 justify-center mt-5 flex-wrap">
          <button className="btn" onClick={restart}>আবার খেলুন</button>
          <button className="btn btn-ghost" onClick={async()=>{
            try{await navigator.share({title:"হারানো শব্দ",text:`আন্দাজ করো কোন জেলা — আমার স্কোর ${bn(score)}!`,url:challenge});}
            catch{await navigator.clipboard?.writeText(challenge).catch(()=>{});toast("চ্যালেঞ্জ লিংক কপি হয়েছে");}}}>বন্ধুকে চ্যালেঞ্জ</button>
        </div>
      </div>
      :<div className="card text-center">
        <p className="opacity-75 text-sm">এই শব্দটা কোন জেলার?</p>
        <p className="serifbn text-5xl my-5">“{v.wordBn}”</p>
        <button className="btn btn-ghost" onClick={()=>speakDemo(v.wordBn,"dada")}>▶ ডেমো কণ্ঠে শুনুন</button>
        <div className="grid grid-cols-2 gap-3 mt-6">
          {options.map(id=>{const d=districtById(id)!;
            const cls=picked?(id===answer?"btn btn-green":id===picked?"btn btn-danger":"btn btn-ghost"):"btn btn-ghost";
            return <button key={id} className={cls} onClick={()=>pick(id)} aria-pressed={picked===id}>
              {picked&&id===answer?"✓ ":picked&&id===picked?"✕ ":""}{d.nameBn}</button>;})}
        </div>
        {picked&&<><p className="mt-4" role="status">
          {picked===answer?"🎉 ঠিক ধরেছেন!":"হলো না — সঠিক উত্তর "+districtById(answer)?.nameBn}
          {v.note?` · ${v.note}`:""}</p>
          <button className="btn mt-3" onClick={next}>{round+1>=TOTAL?"ফলাফল দেখুন":"পরের রাউন্ড →"}</button></>}
      </div>}
    <div className="card"><h2 className="serifbn text-xl">বন্ধুকে চ্যালেঞ্জ করুন</h2>
      <p className="break-all opacity-85 mt-2 text-sm">{challenge}</p>
      <button className="btn btn-ghost btn-sm mt-3" onClick={async()=>{
        await navigator.clipboard?.writeText(challenge).catch(()=>{});toast("লিংক কপি হয়েছে");}}>লিংক কপি করুন</button></div>
  </div>;
}
