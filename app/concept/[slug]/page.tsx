"use client";
import Link from "next/link";
import { use, useMemo, useState } from "react";
import VoiceCard, { speakDemo } from "@/components/VoiceCard";
import BdMap from "@/components/BdMap";
import { conceptById, variants, recordings, districtById } from "@/lib/data";
export default function ConceptPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const c = conceptById(slug);
  const [voice, setVoice] = useState("all"), [age, setAge] = useState("all"), [gen, setGen] = useState("all"), [occ, setOcc] = useState("all");
  const vs = useMemo(() => variants.filter(v => v.conceptId === slug), [slug]);
  const recs = recordings.filter(r => vs.some(v=>v.id===r.variantId) && r.status==="approved"
    && (voice==="all"||r.voiceType===voice) && (age==="all"||r.ageGroup===age)
    && (gen==="all"||r.generation===gen) && (occ==="all"||r.occupation===occ));
  if (!c) return <div className="card">ধারণাটি পাওয়া যায়নি। <Link href="/">হোমে ফিরুন</Link></div>;
  function chorus() { vs.forEach((v,i)=> setTimeout(()=>speakDemo(v.wordBn, i%2?"dadi":"dada"), i*900)); }
  return (
    <div className="flex flex-col gap-6">
      <div className="card">
        <h1 className="serifbn text-4xl">{c.textBn}</h1>
        <p className="opacity-80">{c.textEn} · {c.banglish} · {c.category} {c.isDemo && <span className="badge">ডেমো</span>}</p>
        <p className="mt-3 text-lg">{vs.map(v=>`${v.wordBn} (${districtById(v.districtId)?.nameBn})`).join(" · ")}</p>
        <div className="flex gap-3 mt-4 flex-wrap">
          <button className="btn btn-green" onClick={chorus}>🎶 কোরাস — সবাই একসাথে</button>
          <Link className="btn" href="/record">আপনার এলাকার রূপ যোগ করুন</Link>
          <Link className="btn btn-ghost" href="/compare">দুই থানা তুলনা</Link>
        </div>
      </div>
      <section className="card">
        <h2 className="serifbn text-xl mb-2">ছাঁকনি (filter)</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <select aria-label="কণ্ঠ" value={voice} onChange={e=>setVoice(e.target.value)}><option value="all">সব কণ্ঠ</option><option value="dada">দাদার কণ্ঠ</option><option value="dadi">দাদির কণ্ঠ</option></select>
          <select aria-label="বয়স" value={age} onChange={e=>setAge(e.target.value)}><option value="all">সব বয়স</option><option value="elder">প্রবীণ</option><option value="middle">মাঝবয়সী</option><option value="young">তরুণ</option><option value="child">শিশু</option></select>
          <select aria-label="প্রজন্ম" value={gen} onChange={e=>setGen(e.target.value)}><option value="all">সব প্রজন্ম</option><option value="grandparent">দাদা-দাদি</option><option value="parent">বাবা-মা</option><option value="child">নতুন</option></select>
          <select aria-label="পেশা" value={occ} onChange={e=>setOcc(e.target.value)}><option value="all">সব পেশা</option>{[...new Set(recordings.map(r=>r.occupation))].map(o=><option key={o} value={o}>{o}</option>)}</select>
        </div>
      </section>
      <div className="grid md:grid-cols-2 gap-4">
        {recs.map(r => <VoiceCard key={r.id} recording={r} variant={vs.find(v=>v.id===r.variantId)} />)}
        {recs.length===0 && <p className="card">এই ছাঁকনিতে কোনো কণ্ঠ নেই।</p>}
      </div>
      <section><h2 className="serifbn text-2xl mb-3">🧭 শব্দের সীমানা</h2>
      <p className="opacity-85 mb-3">কোথায় এক শব্দ বদলে আরেক শব্দ হয়ে যায় — মানচিত্রে দেখুন।</p><BdMap compact /></section>
    </div>
  );
}
