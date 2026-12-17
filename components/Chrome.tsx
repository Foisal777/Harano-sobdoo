"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { defaultSettings } from "@/lib/data";
import { supabasePublicConfigured } from "@/lib/env";
import type { SiteSettings } from "@/lib/types";
import { Toasts } from "@/components/ui";
import { Avatar, useAuth } from "@/components/AuthProvider";
export function useSettings(): SiteSettings {
  const [s,setS]=useState<SiteSettings>(defaultSettings);
  useEffect(()=>{try{const raw=localStorage.getItem("hs-settings");if(raw)setS({...defaultSettings,...JSON.parse(raw)});}catch{}},[]);
  return s;
}
const nav:[string,string,string][]=[["/","হোম","🏠"],["/map","মানচিত্র","🗺️"],["/record","কণ্ঠ দিন","🎙️"],
["/compare","তুলনা","⚖️"],["/game","খেলা","🎲"],["/leaderboard","লিডারবোর্ড","🏆"],["/vault","ভল্ট","🔐"],["/indigenous","আদিবাসী ভাষা","🌿"]];
const bottom:[string,string,string][]=[["/","হোম","🏠"],["/map","মানচিত্র","🗺️"],["/record","কণ্ঠ দিন","🎙️"],["/leaderboard","সেরা","🏆"],["/profile","প্রোফাইল","🌾"]];
function isActive(path:string,href:string){return href==="/"?path==="/":path.startsWith(href);}
export function Header(){
  const path=usePathname()||"/"; const [en,setEn]=useState(false);
  const { user, profile, signInWithGoogle, signOut } = useAuth();
  useEffect(()=>{setEn(localStorage.getItem("hs-lang")==="en");},[]);
  return <>
  <a href="#main" className="skip-link">মূল অংশে যান</a>
  <header className="sticky top-0 z-40 backdrop-blur" style={{background:"rgba(13,17,38,.9)",borderBottom:"1px solid rgba(232,163,61,.3)"}}>
    <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-3">
      <Link href="/" className="flex items-center gap-2 no-underline shrink-0" style={{color:"var(--cream)"}} aria-label="হারানো শব্দ — হোম">
        <span aria-hidden className="text-[28px] firefly">🏮</span>
        <span className="leading-tight"><span className="serifbn text-xl font-bold block">হারানো শব্দ</span>
        <span className="hidden sm:block text-[11px] tracking-widest opacity-70">HARANO SHOBDO</span></span>
      </Link>
      <nav className="desktop-nav flex gap-1 flex-wrap ml-auto items-center" aria-label="প্রধান মেনু">
        {nav.map(([href,label,icon])=><Link key={href} href={href} aria-current={isActive(path,href)?"page":undefined}
          className={`nav-link ${isActive(path,href)?"active":""}`}><span aria-hidden>{icon}</span>{label}</Link>)}
        {user
          ? <span className="flex items-center gap-1">
              <Link href="/profile" className={`nav-link ${isActive(path,"/profile")?"active":""}`} aria-label="আমার প্রোফাইল">
                <Avatar profile={profile} size={26}/>{profile?.display_name?.trim()?.split(" ")[0]||"প্রোফাইল"}</Link>
              <button className="chip" onClick={signOut}>লগআউট</button>
            </span>
          : <button className="chip" onClick={()=>signInWithGoogle("/profile")} title="Google login করলে নাম leaderboard-এ save হবে; login ছাড়াও সব করা যায়">
              <span aria-hidden style={{fontWeight:800}}>G</span> লগইন</button>}
        <button className="chip" aria-label="ভাষা বদলান"
          onClick={()=>{const v=!en;setEn(v);localStorage.setItem("hs-lang",v?"en":"bn");document.documentElement.lang=v?"en":"bn";}}>{en?"বাংলা":"EN"}</button>
      </nav>
      {user
        ? <Link href="/profile" className="ml-auto sm:hidden" aria-label="আমার প্রোফাইল"><Avatar profile={profile} size={38}/></Link>
        : <button className="chip ml-auto sm:hidden" onClick={()=>signInWithGoogle("/profile")} aria-label="Google দিয়ে লগইন করুন"><span aria-hidden style={{fontWeight:800}}>G</span> লগইন</button>}
    </div>
    <div className="gamchha" aria-hidden />
  </header>
  <nav className="bottom-nav" aria-label="মোবাইল মেনু">
    {bottom.map(([href,label,icon])=><Link key={href} href={href} aria-current={isActive(path,href)?"page":undefined}
      className={isActive(path,href)?"active":""}><span className="text-xl" aria-hidden>{icon}</span>{label}</Link>)}
  </nav>
  <Toasts/></>;
}
const socialMeta:[keyof SiteSettings,string,string][]=[["facebook","Facebook","f"],["youtube","YouTube","▶"],
["instagram","Instagram","◎"],["tiktok","TikTok","♪"],["whatsapp","WhatsApp","✆"]];
export function Footer(){
  const s=useSettings();
  const links=socialMeta.filter(([k])=>typeof s[k]==="string"&&(s[k] as string).trim());
  return <footer className="mt-16 safe-bottom" style={{borderTop:"1px solid rgba(232,163,61,.3)",background:"rgba(9,12,26,.94)"}}>
    <svg viewBox="0 0 1200 70" className="w-full block" aria-hidden preserveAspectRatio="none" style={{height:56}}>
      <path d="M0,70 L0,45 Q120,25 240,42 T480,38 T720,44 T960,34 T1200,42 L1200,70 Z" fill="#0d3b26"/>
      <g fill="#081f14"><rect x="150" y="18" width="46" height="26"/><path d="M142,20 L173,4 L204,20 Z"/>
      <rect x="880" y="20" width="40" height="24"/><path d="M873,22 L900,7 L927,22 Z"/>
      <circle cx="560" cy="22" r="17"/><rect x="556" y="30" width="8" height="16"/></g>
    </svg>
    <div className="max-w-6xl mx-auto px-4 py-9 grid gap-8 sm:grid-cols-3">
      <div><p className="serifbn font-bold text-xl">🏮 হারানো শব্দ</p>
      <p className="text-sm opacity-75 mt-2">বাংলাদেশের প্রতিটি পাড়ার কণ্ঠ বাঁচিয়ে রাখার জীবন্ত আর্কাইভ। ডেমো তথ্য স্পষ্টভাবে চিহ্নিত।</p>
      {links.length>0&&<span className="flex gap-2 mt-4">{links.map(([k,label,icon])=>
        <a key={k} href={s[k] as string} target="_blank" rel="noreferrer" aria-label={label} title={label}
        className="inline-flex items-center justify-center rounded-full no-underline"
        style={{width:44,height:44,border:"1px solid rgba(232,163,61,.6)",color:"var(--lantern)",fontWeight:700}}>{icon}</a>)}</span>}</div>
      <nav aria-label="ঘুরে দেখুন"><p className="eyebrow mb-2">ঘুরে দেখুন</p>
        <ul className="space-y-1">{nav.slice(0,5).map(([href,label])=><li key={href}><Link href={href}>{label}</Link></li>)}</ul></nav>
      <nav aria-label="তথ্য"><p className="eyebrow mb-2">তথ্য</p>
        <ul className="space-y-1"><li><Link href="/privacy">গোপনীয়তা নীতি</Link></li><li><Link href="/terms">শর্তাবলি</Link></li>
        <li><Link href="/indigenous">আদিবাসী ভাষা</Link></li><li><Link href="/vault">পারিবারিক ভল্ট</Link></li></ul></nav>
    </div>
    <div className="max-w-6xl mx-auto px-4 pb-8 text-sm flex flex-wrap gap-2 justify-between" style={{borderTop:"1px solid rgba(246,236,217,.12)",paddingTop:16}}>
      <span>© {new Date().getFullYear()} <strong>FS Foisal Studios</strong></span>
      <span className="opacity-70">মানচিত্র: geoBoundaries (BBS/OCHA) · আবহাওয়া: Open-Meteo</span>
    </div>
  </footer>;
}
export function DemoNotice(){
  if(supabasePublicConfigured) return null;
  return <div className="card" role="note" style={{borderColor:"rgba(232,163,61,.7)"}}>🌾 <strong>ডেমো মোড:</strong> ডেটাবেস এখনো সংযুক্ত হয়নি — নমুনা শব্দ ও ডেমো কণ্ঠ দেখানো হচ্ছে। Supabase সংযোগ দিলে আসল তথ্য আসবে (README দেখুন)।</div>;
}
