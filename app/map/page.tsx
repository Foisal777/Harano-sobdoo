"use client";
import { useRouter } from "next/navigation";
import BdMap from "@/components/BdMap";
import { useState } from "react";
import { districts, districtVoiceCount } from "@/lib/data";
import { useLiveBundle } from "@/lib/live-client";
export default function MapPage() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const live = useLiveBundle();
  const countOf = (id: string) => districtVoiceCount(id) + (live.counts[id] ?? 0);
  function amarMati() {
    if (!navigator.geolocation) { setMsg("এই ডিভাইসে GPS নেই"); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords; // exact coordinates are never stored or sent
      let best = districts[0], bd = 1e9;
      for (const d of districts) { const dist = (d.lat-latitude)**2 + (d.lng-longitude)**2; if (dist < bd) { bd = dist; best = d; } }
      setMsg(`আপনার মাটি সম্ভবত ${best.nameBn} — নিয়ে যাচ্ছি…`);
      router.push(`/district/${best.slug}`);
    }, () => setMsg("GPS অনুমতি পাওয়া যায়নি — মানচিত্র থেকে জেলা বেছে নিন।"));
  }
  const dark = districts.filter(d => countOf(d.id) === 0);
  return (
    <div className="flex flex-col gap-5">
      <h1 className="serifbn text-3xl">🗺️ কণ্ঠের মানচিত্র</h1>
      <p className="opacity-85">বাংলাদেশ → বিভাগ → জেলা → থানা/উপজেলা → গ্রামের উঠান। জেলায় ট্যাপ করুন।</p>
      <div className="flex gap-3 flex-wrap"><button className="btn btn-green" onClick={amarMati}>📍 আমার মাটি (GPS)</button>
      <span className="badge self-center">{dark.length}টি জেলা এখনো অন্ধকার — প্রথম কণ্ঠের অপেক্ষায়</span></div>
      {msg && <p role="status">{msg}</p>}
      <BdMap onSelect={d => router.push(`/district/${d.slug}`)} counts={live.counts} />
    </div>
  );
}
