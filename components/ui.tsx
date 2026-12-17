"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bn } from "@/lib/format";
export { bn };
export function SectionHead({eyebrow,title,href,linkLabel}:{eyebrow?:string;title:string;href?:string;linkLabel?:string}){
  return <div className="section-head"><div>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}
  <h2 className="serifbn">{title}</h2></div>{href&&<Link href={href} className="btn btn-ghost btn-sm">{linkLabel??"সব দেখুন"} →</Link>}</div>;
}
export function Stat({value,label,icon}:{value:string|number;label:string;icon?:string}){
  return <div className="card card-hover text-center"><p className="text-2xl" aria-hidden>{icon}</p>
  <p className="stat-num">{typeof value==="number"?bn(value):value}</p><p className="opacity-75 text-sm">{label}</p></div>;
}
export function EmptyState({icon="🌾",title,body,href,cta}:{icon?:string;title:string;body?:string;href?:string;cta?:string}){
  return <div className="empty-state"><p className="text-5xl floaty" aria-hidden>{icon}</p>
  <h3 className="serifbn text-xl mt-2">{title}</h3>{body&&<p className="opacity-80 mt-1">{body}</p>}
  {href&&<Link className="btn mt-4" href={href}>{cta??"কণ্ঠ দিন"}</Link>}</div>;
}
export function ProgressBar({value,max,label}:{value:number;max:number;label?:string}){
  const p=max>0?Math.min(100,Math.round(value/max*100)):0;
  return <div>{label&&<p className="flex justify-between text-sm mb-1"><span>{label}</span><span>{bn(p)}%</span></p>}
  <div className="progress" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}><span style={{width:p+"%"}}/></div></div>;
}
export function toast(message:string){ if(typeof window!=="undefined") window.dispatchEvent(new CustomEvent("hs-toast",{detail:message})); }
export function Toasts(){
  const [items,setItems]=useState<{id:number;msg:string}[]>([]);
  useEffect(()=>{ const h=(e:Event)=>{ const msg=(e as CustomEvent<string>).detail; const id=Date.now()+Math.random();
    setItems(x=>[...x.slice(-2),{id,msg}]); setTimeout(()=>setItems(x=>x.filter(i=>i.id!==id)),3600); };
    window.addEventListener("hs-toast",h); return ()=>window.removeEventListener("hs-toast",h); },[]);
  return <div className="toast-wrap" aria-live="polite">{items.map(i=><div key={i.id} className="toast">{i.msg}</div>)}</div>;
}
export function SkeletonCards({n=3}:{n?:number}){
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="লোড হচ্ছে">
  {Array.from({length:n}).map((_,i)=><div key={i} className="skeleton" style={{height:150}}/>)}</div>;
}
