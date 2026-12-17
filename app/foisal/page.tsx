"use client";
import { useEffect, useState } from "react";
import { defaultSettings, districts, divisions, concepts, variants, recordings, districtById } from "@/lib/data";
import type { SiteSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

type PendingItem = {
  id: string; status: string; createdAt?: string; audioBytes?: number; audioUrl?: string;
  source?: "db" | "demo";
  fields: {
    speakerName?: string; voiceType?: string; ageGroup?: string; gender?: string;
    occupation?: string; generation?: string; districtId?: string; conceptText?: string;
    wordBn?: string; wordText?: string; conceptId?: string; variantId?: string;
    durationSeconds?: string; userId?: string;
  };
};
type DemoStats = {
  db?: { recordings: number; variants: number; concepts: number } | null;
  seeded?: { id: string; word?: string; speaker?: string; voiceType?: string }[];
  concepts?: number; variants?: number;
  storePending?: number; storeTotal?: number; votes?: number;
};
export default function AdminPage() {
  const [authed,setAuthed]=useState(false),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[msg,setMsg]=useState("");
  const [pending,setPending]=useState<PendingItem[]>([]),[audit,setAudit]=useState<string[]>([]),[demo,setDemo]=useState<DemoStats|null>(null),[hiddenDemo,setHiddenDemo]=useState<string[]>([]);
  const [settings,setSettings]=useState<SiteSettings>(defaultSettings);
  const [newPlace,setNewPlace]=useState("");
  useEffect(()=>{ document.title="অ্যাডমিন — হারানো শব্দ";
    try{ const raw=localStorage.getItem("hs-settings"); if(raw) setSettings({...defaultSettings,...JSON.parse(raw)}); }catch{}
    load();
  },[]);
  async function load(){ const r=await fetch("/api/admin/moderate"); if(r.ok){ const j=await r.json(); setAuthed(true); setPending(j.pending||[]); setAudit(j.audit||[]); setDemo(j.demo||null); } }
  // নতুন কণ্ঠ জমা হলে বিনা রিফ্রেশেই প্যানেলে দেখা যাবে
  useEffect(()=>{ if(!authed) return; const t=setInterval(load,15000); return ()=>clearInterval(t); },[authed]);
  async function login(e:React.FormEvent){ e.preventDefault();
    const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
    const j=await r.json(); if(j.ok){ setAuthed(true); setMsg(j.demo?"ডেমো অ্যাডমিন মোড — .env-এ ADMIN_EMAIL/ADMIN_PASSWORD সেট করুন।":""); load(); } else setMsg(j.message); }
  async function moderate(id:string,status:string,voiceType?:string){
    await fetch("/api/admin/moderate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status,voiceType})}); load(); }
  function saveSettings(){ localStorage.setItem("hs-settings",JSON.stringify(settings)); setMsg("সেটিংস সংরক্ষিত — ফুটারে সোশ্যাল আইকন আপডেট হবে। (Production-এ site_settings টেবিলে যাবে)"); }
  if(!authed) return <div className="card max-w-md mx-auto mt-10">
    <h1 className="serifbn text-3xl">🔐 অ্যাডমিন প্রবেশ</h1>
    <p className="opacity-80 mt-2">শুধু অ্যাডমিনের জন্য।</p>
    <form onSubmit={login}>
      <label>ইমেইল</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/>
      <label>পাসওয়ার্ড</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/>
      <button className="btn w-full justify-center mt-5" type="submit">প্রবেশ করুন</button>
    </form>{msg&&<p className="mt-3" role="alert">{msg}</p>}</div>;
  return <div className="flex flex-col gap-6">
    <div className="flex items-center gap-3 flex-wrap"><h1 className="serifbn text-3xl">🛠️ অ্যাডমিন প্যানেল</h1>
      <button className="btn btn-ghost ml-auto" onClick={async()=>{await fetch("/api/admin/login",{method:"DELETE"});setAuthed(false);}}>লগআউট</button></div>
    {msg&&<p className="card" role="status">{msg}</p>}
    <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[["বিভাগ",divisions.length],["জেলা",districts.length],["ধারণা",concepts.length],["রূপ",variants.length],["কণ্ঠ (ডেমো)",recordings.length],["যাচাই বাকি",pending.filter(p=>p.status==="pending").length]].map(([k,n])=>
        <div key={k} className="card card-hover text-center"><p className="stat-num">{Number(n).toLocaleString("bn-BD")}</p><p className="opacity-75">{k}</p></div>)}
    </section>
    <section className="grid md:grid-cols-2 gap-4">
      <div className="card"><h2 className="serifbn text-xl mb-3">📊 বিভাগ অনুযায়ী কণ্ঠ (ডেমো)</h2>
        {divisions.map(div=>{const n=districts.filter(d=>d.divisionId===div.id)
          .reduce((s,d)=>s+recordings.filter(r=>variants.some(v=>v.id===r.variantId&&v.districtId===d.id)).length,0);
          const max=Math.max(1,...divisions.map(x=>districts.filter(d=>d.divisionId===x.id)
            .reduce((s,d)=>s+recordings.filter(r=>variants.some(v=>v.id===r.variantId&&v.districtId===d.id)).length,0)));
          return <div key={div.id} className="bar-row"><span>{div.nameBn}</span>
            <span className="bar-track"><span className="bar-fill" style={{display:"block",width:(n/max*100)+"%"}}/></span>
            <span className="text-right">{n.toLocaleString("bn-BD")}</span></div>;})}
      </div>
      <div className="card"><h2 className="serifbn text-xl mb-3">🎙️ কণ্ঠের ধরন (ডেমো)</h2>
        {([["দাদার কণ্ঠ",recordings.filter(r=>r.voiceType==="dada").length],
           ["দাদির কণ্ঠ",recordings.filter(r=>r.voiceType==="dadi").length],
           ["বিপন্ন শব্দের রূপ",variants.filter(v=>v.endangered).length],
           ["যাচাই বাকি",pending.filter(p=>p.status==="pending").length]] as [string,number][])
          .map(([label,n])=><div key={label} className="bar-row"><span>{label}</span>
            <span className="bar-track"><span className="bar-fill" style={{display:"block",width:(n/Math.max(1,recordings.length)*100)+"%"}}/></span>
            <span className="text-right">{n.toLocaleString("bn-BD")}</span></div>)}
        <p className="text-sm opacity-70 mt-3">Production-এ এই হিসাব Supabase থেকে আসবে।</p>
      </div>
    </section>
    <section className="card"><h2 className="serifbn text-2xl mb-3">🎧 যাচাইয়ের সারি (moderation)</h2>
      {pending.length===0&&<p className="opacity-80">কোনো নতুন কণ্ঠ জমা পড়েনি।</p>}
      {pending.map(p=>{
        const d=p.fields.districtId?districtById(p.fields.districtId):undefined;
        const ageBn={child:"শিশু",young:"তরুণ",middle:"মাঝবয়সী",elder:"প্রবীণ"}[p.fields.ageGroup||""]||p.fields.ageGroup||"";
        const genBn={grandparent:"দাদা-দাদি প্রজন্ম",parent:"বাবা-মা প্রজন্ম",child:"নতুন প্রজন্ম"}[p.fields.generation||""]||"";
        return <div key={p.id} className="py-4" style={{borderTop:"1px solid rgba(246,236,217,.15)"}}>
          <div className="flex gap-2 flex-wrap items-center">
            <strong className="serifbn text-xl">“{p.fields.wordBn||p.fields.conceptText||"কণ্ঠ"}”</strong>
            <span className="badge">{p.fields.voiceType==="dada"?"👴 দাদার কণ্ঠ":"👵 দাদির কণ্ঠ"}</span>
            <span className="badge badge-green">{d?.nameBn||p.fields.districtId||"জেলা নেই"}</span>
            {p.source==="db"?<span className="badge">🗄️ ডাটাবেস</span>:<span className="badge">💻 ইন-মেমরি</span>}
            <span className="badge">{p.status==="pending"?"⏳ যাচাই বাকি":p.status}</span>
            {p.createdAt&&<span className="text-xs opacity-70">{new Date(p.createdAt).toLocaleString("bn-BD",{dateStyle:"medium",timeStyle:"short"})}</span>}
          </div>
          <p className="text-sm opacity-85 mt-1.5">
            🎤 {p.fields.speakerName||"নাম নেই"}
            {ageBn&&` · ${ageBn}`}
            {p.fields.gender&&` · ${{male:"পুরুষ",female:"নারী",other:"অন্য"}[p.fields.gender]||p.fields.gender}`}
            {genBn&&` · ${genBn}`}
            {p.fields.occupation&&` · পেশা: ${p.fields.occupation}`}
            {p.fields.durationSeconds&&` · ⏱ ${p.fields.durationSeconds} সেকেন্ড`}
            {((p.audioBytes??0)>0)&&` · ${(p.audioBytes!/1024).toFixed(0)}KB`}
          </p>
          {p.fields.conceptText&&<p className="text-sm opacity-75">ধারণা: {p.fields.conceptText}</p>}
          {/* অ্যাডমিন এখন সত্যিই শুনতে পারবেন — এটাই মূল যাচাই */}
          {p.audioUrl
            ? <div className="mt-2"><audio controls preload="metadata" src={p.audioUrl} className="w-full" style={{minHeight:44}}
                aria-label={`কণ্ঠ শুনুন — ${p.fields.speakerName||""}`}/></div>
            : <p className="mt-2 text-sm" role="alert">⚠ অডিও পাওয়া যায়নি — শুধু তথ্য দেখা যাচ্ছে। (স্টোরেজ কনফিগ যাচাই করুন)</p>}
          <div className="flex gap-2 mt-3 flex-wrap">
            <button className="btn btn-green" onClick={()=>moderate(p.id,"approved")}>✅ অনুমোদন — সাইটে লাইভ</button>
            <button className="btn btn-ghost" onClick={()=>moderate(p.id,"rejected")}>❌ প্রত্যাখ্যান</button>
            <button className="btn btn-ghost" onClick={()=>moderate(p.id,p.status,p.fields.voiceType==="dada"?"dadi":"dada")}>দাদা/দাদি বদলান</button>
            <button className="btn btn-danger btn-sm" onClick={()=>moderate(p.id,"removed")}>🗑 মুছুন</button>
          </div>
        </div>;})}
    </section>
    <section className="card"><h2 className="serifbn text-2xl">🔗 ফুটার সোশ্যাল লিংক</h2>
      {(["facebook","youtube","instagram","tiktok","whatsapp"] as const).map(k=><div key={k}><label>{k}</label>
        <input value={settings[k]} onChange={e=>setSettings({...settings,[k]:e.target.value})} placeholder="https://… (খালি রাখলে আইকন লুকানো থাকবে)"/></div>)}
      <h3 className="serifbn text-xl mt-5">ফিচার ফ্ল্যাগ (পরবর্তী ধাপ)</h3>
      {([["ar","AR শব্দ খোঁজা"],["aiDialectGuess","AI ভাষার DNA (বিনোদন)"],["aiTranslator","AI অনুবাদক"]] as const).map(([k,label])=>
        <label key={k} className="flex gap-2 items-center" style={{fontWeight:400}}>
          <input type="checkbox" style={{width:22,height:22,minHeight:22}} checked={settings.flags[k]}
            onChange={e=>setSettings({...settings,flags:{...settings.flags,[k]:e.target.checked}})}/> {label}</label>)}
      <button className="btn mt-4" onClick={saveSettings}>সেটিংস সংরক্ষণ</button>
    </section>
    <section className="card"><h2 className="serifbn text-2xl">📍 জায়গা যোগ করুন</h2>
      <p className="opacity-80">ইউনিয়ন/গ্রাম/থানা যোগের অনুরোধ এখানে নোট করুন; production-এ locations টেবিলে সংরক্ষিত হয়।</p>
      <label>নতুন জায়গার নাম</label><input value={newPlace} onChange={e=>setNewPlace(e.target.value)} placeholder="যেমন: চর আলেকজান্ডার ইউনিয়ন, লক্ষ্মীপুর"/>
      <button className="btn btn-ghost mt-3" onClick={()=>{setMsg(`নোট করা হয়েছে: ${newPlace}`);setNewPlace("");}}>যোগ করুন</button>
      <h3 className="serifbn text-xl mt-5">⭐ ফিচার্ড শব্দ</h3>
      <p>{concepts.filter(c=>settings.featuredConceptIds.includes(c.id)).map(c=>c.textBn).join(" · ")}</p>
      <h3 className="serifbn text-xl mt-5">🧹 ডেমো তথ্য</h3>
      <p className="opacity-85">সেট করা ডেমো শব্দ/কণ্ঠ Supabase connect করার পরেও শোনা যাবে (is_demo চিহ্নিত)। চাইলে এখান থেকে সব একসাথে, বা একটা একটা করে মুছে ফেলুন — আসল user-এর কণ্ঠে হাত পড়বে না।</p>
      {demo?.db
        ? <p className="mt-2">ডেটাবেসে ডেমো: কণ্ঠ {demo.db.recordings}টি · রূপ {demo.db.variants}টি · ধারণা {demo.db.concepts}টি</p>
        : <p className="mt-2 opacity-80">Supabase এখনো connect হয়নি — app-এর ভেতরের ডেমো কণ্ঠ {demo?.seeded?.length??0}টি শোনা যাচ্ছে।</p>}
      <button className="btn btn-danger mt-3" onClick={async()=>{
        if(!confirm("সব ডেমো শব্দ ও কণ্ঠ মুছে ফেলবেন? আসল user-এর কণ্ঠ মুছবে না।"))return;
        const r=await fetch("/api/admin/moderate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"delete-all-demo"})});
        const j=await r.json(); setMsg(j.message||"মুছে ফেলা হয়েছে।"); setHiddenDemo((demo?.seeded||[]).map((x:{id:string})=>x.id)); load();
      }}>🗑️ সব ডেমো মুছে ফেলুন</button>
      <div className="mt-4">
        {(demo?.seeded||[]).filter((x:{id:string})=>!hiddenDemo.includes(x.id)).map((x:{id:string;voiceType?:string;word?:string;speaker?:string;age?:string;createdAt?:string})=>
          <p key={x.id} className="py-2 flex gap-2 flex-wrap items-center" style={{borderTop:"1px solid rgba(246,236,217,.12)"}}>
            <span>{x.voiceType==="dada"?"👴":"👵"}</span><strong>“{x.word}”</strong>
            <span className="opacity-80">{x.speaker}</span><span className="badge">ডেমো</span>
            <button className="btn btn-ghost btn-sm ml-auto" onClick={async()=>{
              if(!confirm(`ডেমো কণ্ঠ “${x.word}” মুছবেন?`))return;
              await fetch("/api/admin/moderate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"delete-demo-item",id:x.id})});
              setHiddenDemo(h=>[...h,x.id]); setMsg("একটি ডেমো কণ্ঠ মোছা হয়েছে।"); load();
            }}>মুছুন</button>
          </p>)}
      </div>
    </section>
    <section className="card"><h2 className="serifbn text-2xl mb-2">📜 অডিট লগ ও রিপোর্ট</h2>
      {audit.length===0?<p className="opacity-80">এখনো কোনো ঘটনা নেই।</p>:audit.map((a,i)=><p key={i} className="text-sm py-1">{a}</p>)}
    </section>
  </div>;
}
