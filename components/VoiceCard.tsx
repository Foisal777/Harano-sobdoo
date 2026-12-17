"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Recording, Variant } from "@/lib/types";
import { districtById } from "@/lib/data";
import { bn, toast } from "@/components/ui";

export function speakDemo(text:string, voiceType:"dada"|"dadi", rate=0.82, onEnd?:()=>void){
  try{
    const u=new SpeechSynthesisUtterance(text);
    u.lang="bn-BD"; u.rate=rate; u.pitch=voiceType==="dada"?0.7:1.05;
    const v=speechSynthesis.getVoices().find(x=>x.lang.startsWith("bn"));
    if(v)u.voice=v; if(onEnd){u.onend=onEnd;u.onerror=onEnd;}
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch{ onEnd?.(); }
}
const bars=(seed:string)=>Array.from({length:26},(_,i)=>{
  const c=seed.charCodeAt(i%seed.length)+i*7; return 8+(c%26);});
export default function VoiceCard({recording,variant}:{recording:Recording;variant?:Variant}){
  const [votes,setVotes]=useState(recording.votes);
  const [voted,setVoted]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(0.82);
  const [pop,setPop]=useState(false);
  const audioRef=useRef<HTMLAudioElement|null>(null);
  const district=variant?districtById(variant.districtId):undefined;
  useEffect(()=>()=>{audioRef.current?.pause();},[]);
  function play(){
    if(playing){audioRef.current?.pause();try{speechSynthesis.cancel();}catch{}setPlaying(false);return;}
    setPlaying(true);
    if(recording.audioUrl){
      const a=new Audio(recording.audioUrl); a.playbackRate=speed/0.82; audioRef.current=a;
      a.onended=()=>setPlaying(false); a.onerror=()=>setPlaying(false);
      a.play().catch(()=>setPlaying(false));
    } else if(variant){ speakDemo(variant.wordBn,recording.voiceType,speed,()=>setPlaying(false)); }
    else setPlaying(false);
  }
  async function vote(){
    const session=localStorage.getItem("hs-session")||(()=>{const s=crypto.randomUUID();localStorage.setItem("hs-session",s);return s;})();
    const res=await fetch("/api/vote",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({recordingId:recording.id,session})});
    const j=await res.json().catch(()=>({}));
    if(j.ok){setVoted(!voted);setVotes(v=>voted?v-1:v+1);setPop(true);setTimeout(()=>setPop(false),400);
      toast(voted?"ভোট তুলে নেওয়া হয়েছে":"✓ এটাই বলি — ভোট যোগ হয়েছে");}
    else toast(j.message||"ভোট দেওয়া যায়নি");
  }
  async function report(){
    const reason=prompt("রিপোর্টের কারণ লিখুন (কমপক্ষে ৩ অক্ষর)"); if(!reason)return;
    const res=await fetch("/api/recordings",{method:"PATCH",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({action:"report",recordingId:recording.id,reason})});
    const j=await res.json().catch(()=>({}));
    toast((j.ok? "রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ।" : j.message)||"রিপোর্ট পাঠানো যায়নি");
  }
  async function share(){
    const url=`${location.origin}/share/${recording.id}`;
    try{ await navigator.share({title:"হারানো শব্দ",text:`“${variant?.wordBn}” — ${district?.nameBn}`,url}); }
    catch{ await navigator.clipboard?.writeText(url).catch(()=>{}); toast("শেয়ার লিংক কপি হয়েছে"); }
  }
  return <article className="card card-hover">
    <div className="flex items-start gap-3 flex-wrap">
      <span className="text-[42px] leading-none" aria-hidden>{recording.voiceType==="dada"?"👴":"👵"}</span>
      <div className="flex-1 min-w-[180px]">
        <h3 className="serifbn text-2xl">{variant?.wordBn??"কণ্ঠ"}</h3>
        <p className="opacity-80 text-sm">{recording.speakerName} · {recording.voiceType==="dada"?"দাদার কণ্ঠ":"দাদির কণ্ঠ"} · {district?.nameBn} · {recording.occupation}</p>
        <p className="flex gap-2 mt-2 flex-wrap">
          {recording.isDemo&&<span className="badge">ডেমো কণ্ঠ — আসল রেকর্ডিং নয়</span>}
          {variant?.endangered&&<span className="badge">✨ বিপন্ন শব্দ</span>}
          <span className="badge badge-green">{recording.generation==="grandparent"?"দাদা-দাদি প্রজন্ম":recording.generation==="parent"?"বাবা-মা প্রজন্ম":"নতুন প্রজন্ম"}</span>
        </p>
      </div>
      <span className="badge" title="এটাই বলি ভোট">♥ {bn(votes)}</span>
    </div>
    <div className={`wave mt-3 ${playing?"playing":""}`} aria-hidden>
      {bars(recording.id+(variant?.wordBn??"")).map((h,i)=><i key={i} style={{height:h,animationDelay:(i%7)*0.09+"s"}}/>)}
    </div>
    <div className="flex gap-2 mt-3 flex-wrap items-center">
      <button className="btn" onClick={play} aria-pressed={playing}>{playing?"⏸ থামান":"▶ শুনুন"}</button>
      <label className="sr-only" htmlFor={`speed-${recording.id}`}>শোনার গতি</label>
      <select id={`speed-${recording.id}`} value={speed} onChange={e=>setSpeed(Number(e.target.value))}
        style={{width:"auto",minHeight:48}} aria-label="শোনার গতি">
        <option value={0.6}>ধীরে</option><option value={0.82}>স্বাভাবিক</option><option value={1.05}>দ্রুত</option>
      </select>
      <button className={`${voted?"btn btn-green":"btn btn-ghost"} ${pop?"vote-pop":""}`} onClick={vote} aria-pressed={voted}>
        {voted?"✓":""} এটাই বলি · {bn(votes)}</button>
      {district&&<Link className="btn btn-ghost btn-sm" href={`/courtyard/${district.slug}`}>🏮 উঠান</Link>}
      <button className="btn btn-ghost btn-sm" onClick={share}>↗ শেয়ার</button>
      <Link className="btn btn-ghost btn-sm" href={`/share/${recording.id}`}>শেয়ার কার্ড</Link>
      <button className="btn btn-ghost btn-sm" onClick={report}>রিপোর্ট</button>
    </div>
  </article>;
}
