"use client";
import Link from "next/link";
import { useState } from "react";
import { searchAll, districtById } from "@/lib/data";
export default function SearchBox() {
  const [q, setQ] = useState("");
  const r = searchAll(q);
  const empty = q.trim() && !r.concepts.length && !r.variants.length && !r.districts.length;
  return (
    <div>
      <label htmlFor="hs-search">শব্দ খুঁজুন — বাংলা, English বা Banglish</label>
      <input id="hs-search" value={q} onChange={e => setQ(e.target.value)} placeholder="যেমন: আমি যাবো / pani / Sylhet" autoComplete="off" />
      {q.trim() && (
        <div className="card mt-3" aria-live="polite">
          {empty && <p>কিছু পাওয়া যায়নি। <Link href="/record">প্রথম কণ্ঠটি আপনিই দিন →</Link></p>}
          {r.concepts.map(c => <p key={c.id}><Link href={`/concept/${c.id}`}>📖 {c.textBn} <span className="opacity-70">({c.textEn})</span></Link></p>)}
          {r.variants.map(v => <p key={v.id}><Link href={`/concept/${v.conceptId}`}>🗣️ {v.wordBn} <span className="opacity-70">— {districtById(v.districtId)?.nameBn}</span></Link></p>)}
          {r.districts.map(d => <p key={d.id}><Link href={`/district/${d.slug}`}>📍 {d.nameBn} <span className="opacity-70">({d.nameEn})</span></Link></p>)}
        </div>
      )}
    </div>
  );
}
