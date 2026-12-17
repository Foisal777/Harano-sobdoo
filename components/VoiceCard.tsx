"use client";
import { Portrait } from "@/components/Characters";
import Link from "next/link";
import { useState } from "react";
import type { Recording, Variant } from "@/lib/types";
import { districtById } from "@/lib/data";

export function speakDemo(text: string, voiceType: "dada"|"dadi") {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "bn-BD"; u.rate = 0.82; u.pitch = voiceType === "dada" ? 0.7 : 1.05;
    const v = speechSynthesis.getVoices().find(x => x.lang.startsWith("bn"));
    if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
export default function VoiceCard({ recording, variant }: { recording: Recording; variant?: Variant }) {
  const [votes, setVotes] = useState(recording.votes);
  const [voted, setVoted] = useState(false);
  const [msg, setMsg] = useState("");
  const district = variant ? districtById(variant.districtId) : undefined;
  async function vote() {
    const session = localStorage.getItem("hs-session") || (() => { const s = crypto.randomUUID(); localStorage.setItem("hs-session", s); return s; })();
    const res = await fetch("/api/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recordingId: recording.id, session }) });
    const j = await res.json().catch(() => ({}));
    if (j.ok) { setVoted(!voted); setVotes(v => voted ? v - 1 : v + 1); } else setMsg(j.message || "ভোট দেওয়া যায়নি");
  }
  async function report() {
    const reason = prompt("রিপোর্টের কারণ লিখুন"); if (!reason) return;
    await fetch("/api/recordings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "report", recordingId: recording.id, reason }) });
    setMsg("রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ।");
  }
  return (
    <article className="card">
      <div className="flex items-start gap-3 flex-wrap">
        <Portrait type={recording.voiceType} className="w-16 h-16 shrink-0" />
        <div className="flex-1 min-w-[180px]">
          <h3 className="serifbn text-2xl">{variant?.wordBn ?? "কণ্ঠ"}</h3>
          <p className="opacity-80 text-sm">{recording.speakerName} · {recording.voiceType === "dada" ? "দাদার কণ্ঠ" : "দাদির কণ্ঠ"} · {district?.nameBn} · {recording.occupation}</p>
          <p className="flex gap-2 mt-2 flex-wrap">
            {recording.isDemo && <span className="badge">ডেমো কণ্ঠ — আসল রেকর্ডিং নয়</span>}
            {variant?.endangered && <span className="badge">✨ বিপন্ন শব্দ</span>}
            <span className="badge">{recording.generation === "grandparent" ? "দাদা-দাদি প্রজন্ম" : recording.generation === "parent" ? "বাবা-মা প্রজন্ম" : "নতুন প্রজন্ম"}</span>
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-4 flex-wrap">
        <button className="btn" onClick={() => recording.audioUrl ? new Audio(recording.audioUrl).play() : variant && speakDemo(variant.wordBn, recording.voiceType)}>▶ শুনুন</button>
        <button className={voted ? "btn btn-green" : "btn btn-ghost"} onClick={vote} aria-pressed={voted}>এটাই বলি · {votes}</button>
        {district && <Link className="btn btn-ghost" href={`/courtyard/${district.slug}`}>উঠানে যান</Link>}
        <Link className="btn btn-ghost" href={`/share/${recording.id}`}>শেয়ার কার্ড</Link>
        <button className="btn btn-ghost" onClick={report}>রিপোর্ট</button>
      </div>
      {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
    </article>
  );
}
