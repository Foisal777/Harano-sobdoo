"use client";
import { useState } from "react";
export default function VaultPage() {
  const [title,setTitle]=useState(""),[note,setNote]=useState(""),[pin,setPin]=useState(""),[unlockAt,setUnlockAt]=useState("");
  const [code,setCode]=useState(""),[openPin,setOpenPin]=useState(""),[msg,setMsg]=useState(""),[opened,setOpened]=useState<any>(null);
  async function create(){ const r=await fetch("/api/vault",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"create",title,note,pin,unlockAt})});
    const j=await r.json(); setMsg(j.ok?`${j.message} কোড: ${j.code}`:j.message); }
  async function open(){ const r=await fetch("/api/vault",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"open",code,pin:openPin})});
    const j=await r.json(); if(j.ok) setOpened(j); else setMsg(j.message); }
  return <div className="flex flex-col gap-6 max-w-2xl mx-auto">
    <h1 className="serifbn text-3xl">🔐 পারিবারিক ভল্ট ও টাইম ক্যাপসুল</h1>
    <p className="opacity-85">অ্যাকাউন্ট ছাড়াই গোপন কোড + PIN দিয়ে পরিবারের কণ্ঠ ও স্মৃতি রাখুন। খোলার তারিখ দিলে সেটি টাইম ক্যাপসুল — তার আগে খুলবে না।</p>
    <section className="card"><h2 className="serifbn text-2xl">নতুন ভল্ট বানান</h2>
      <label>শিরোনাম</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="যেমন: দাদির গল্প" />
      <label>স্মৃতি / নোট</label><textarea value={note} onChange={e=>setNote(e.target.value)} rows={4} />
      <label>PIN (কমপক্ষে ৪ সংখ্যা)</label><input value={pin} onChange={e=>setPin(e.target.value)} inputMode="numeric" type="password" />
      <label>খোলার তারিখ (টাইম ক্যাপসুল হলে)</label><input type="date" value={unlockAt} onChange={e=>setUnlockAt(e.target.value)} />
      <button className="btn mt-4" onClick={create}>ভল্ট তৈরি করুন</button></section>
    <section className="card"><h2 className="serifbn text-2xl">ভল্ট খুলুন</h2>
      <label>গোপন কোড</label><input value={code} onChange={e=>setCode(e.target.value)} />
      <label>PIN</label><input value={openPin} onChange={e=>setOpenPin(e.target.value)} type="password" inputMode="numeric" />
      <button className="btn btn-green mt-4" onClick={open}>খুলুন</button>
      {opened && <div className="mt-4">{opened.locked
        ? <p>⏳ “{opened.title}” এখনো বন্ধ — খুলবে {new Date(opened.unlockAt).toLocaleDateString("bn-BD")} তারিখে।</p>
        : <><h3 className="serifbn text-xl">{opened.title}</h3><p className="mt-2 whitespace-pre-wrap">{opened.note}</p></>}</div>}
    </section>
    {msg && <p className="card" role="status">{msg}</p>}
  </div>;
}
