"use client";
import { useState } from "react";
import { bn, toast } from "@/components/ui";
function PinPad({value,onChange,label}:{value:string;onChange:(v:string)=>void;label:string}){
  return <div>
    <p className="text-center font-semibold mt-2">{label}</p>
    <div className="pin-dots" aria-label={`${label}: ${bn(value.length)}টি সংখ্যা দেওয়া হয়েছে`}>
      {[0,1,2,3].map(i=><i key={i} className={value.length>i?"filled":""}/>)}
    </div>
    <div className="pin-pad" role="group" aria-label={label}>
      {["১","২","৩","৪","৫","৬","৭","৮","৯","","০","⌫"].map((k,i)=>{
        const digit="123456789 0".replace(" ","")[i]??"";
        if(!k)return <span key={i}/>;
        return <button key={i} type="button" aria-label={k==="⌫"?"মুছুন":k}
          onClick={()=>onChange(k==="⌫"?value.slice(0,-1):(value+digit).slice(0,8))}>{k}</button>;})}
    </div>
  </div>;
}
export default function VaultPage(){
  const [title,setTitle]=useState(""),[note,setNote]=useState(""),[pin,setPin]=useState(""),[unlockAt,setUnlockAt]=useState("");
  const [code,setCode]=useState(""),[openPin,setOpenPin]=useState(""),[msg,setMsg]=useState(""),[opened,setOpened]=useState<{locked?:boolean;title?:string;note?:string;unlockAt?:string}|null>(null);
  const [busy,setBusy]=useState(false);
  async function create(){
    if(pin.length<4){toast("কমপক্ষে ৪ সংখ্যার PIN দিন");return;}
    setBusy(true);
    const r=await fetch("/api/vault",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({action:"create",title,note,pin,unlockAt})});
    const j=await r.json(); setBusy(false);
    setMsg(j.ok?`${j.message} কোড: ${j.code}`:j.message);
    if(j.ok)toast("🔐 ভল্ট তৈরি হয়েছে — কোডটি যত্নে রাখুন");
  }
  async function open(){
    setBusy(true);
    const r=await fetch("/api/vault",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({action:"open",code,pin:openPin})});
    const j=await r.json(); setBusy(false);
    if(j.ok){setOpened(j);toast(j.locked?"⏳ টাইম ক্যাপসুল এখনো বন্ধ":"🔓 ভল্ট খুলেছে");}
    else{setMsg(j.message);toast(j.message);}
  }
  return <div className="flex flex-col gap-6 max-w-2xl mx-auto reveal">
    <div><p className="eyebrow">পরিবারের স্মৃতি</p>
    <h1 className="serifbn text-3xl sm:text-4xl">🔐 পারিবারিক ভল্ট ও টাইম ক্যাপসুল</h1>
    <p className="opacity-85 mt-1">অ্যাকাউন্ট ছাড়াই গোপন কোড + PIN দিয়ে পরিবারের কণ্ঠ ও স্মৃতি রাখুন। খোলার তারিখ দিলে সেটি টাইম ক্যাপসুল — তার আগে খুলবে না।</p></div>
    <section className="card"><h2 className="serifbn text-2xl">নতুন ভল্ট বানান</h2>
      <label htmlFor="v-title">শিরোনাম</label>
      <input id="v-title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="যেমন: দাদির গল্প"/>
      <label htmlFor="v-note">স্মৃতি / নোট</label>
      <textarea id="v-note" value={note} onChange={e=>setNote(e.target.value)} rows={4} placeholder="পরিবারের গল্প, গান, মুখের ভাষা…"/>
      <PinPad value={pin} onChange={setPin} label="PIN বেছে নিন (কমপক্ষে ৪ সংখ্যা)"/>
      <label htmlFor="v-unlock">খোলার তারিখ (টাইম ক্যাপসুল হলে)</label>
      <input id="v-unlock" type="date" value={unlockAt} onChange={e=>setUnlockAt(e.target.value)}/>
      <button className="btn w-full justify-center mt-5" onClick={create} disabled={busy}>
        {busy?"তৈরি হচ্ছে…":"🔐 ভল্ট তৈরি করুন"}</button>
    </section>
    <section className="card"><h2 className="serifbn text-2xl">ভল্ট খুলুন</h2>
      <label htmlFor="v-code">গোপন কোড</label>
      <input id="v-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" placeholder="ভল্ট তৈরির সময় পাওয়া কোড"/>
      <PinPad value={openPin} onChange={setOpenPin} label="PIN দিন"/>
      <button className="btn btn-green w-full justify-center mt-5" onClick={open} disabled={busy}>
        {busy?"খুলছে…":"🔓 খুলুন"}</button>
      {opened&&<div className="mt-5 card" aria-live="polite">{opened.locked
        ?<p className="text-center py-4"><span className="text-5xl block" aria-hidden>⏳</span>
          “{opened.title}” এখনো বন্ধ — খুলবে {opened.unlockAt?new Date(opened.unlockAt).toLocaleDateString("bn-BD"):""} তারিখে।</p>
        :<><h3 className="serifbn text-xl">{opened.title}</h3><p className="mt-2 whitespace-pre-wrap">{opened.note}</p></>}</div>}
    </section>
    {msg&&<p className="card break-all" role="status">{msg}</p>}
  </div>;
}
