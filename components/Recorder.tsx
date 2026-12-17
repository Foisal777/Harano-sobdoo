"use client";

/**
 * Recorder — কণ্ঠ পাঠান। First step is always the voice card:
 * ছেলে: দাদার কণ্ঠ / মেয়ে: দাদির কণ্ঠ — recording is locked until chosen.
 * MediaRecorder with runtime format detection (webm/opus, mp4/AAC on
 * Safari), 60s cap, live waveform, preview + re-record, consent (plus
 * guardian consent for children), in-app-browser guidance, and submit to
 * POST /api/recordings with retry. Bangla UI, big tap targets.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { districts } from "../lib/data";
import type { VoiceType } from "../lib/types";

export interface RecorderProps {
  conceptId?: string;
  variantId?: string;
  districtId?: string;
  onDone?: (msg: string) => void;
}

type AgeGroup = "child" | "young" | "middle" | "elder";
type Gender = "male" | "female" | "other";
type Generation = "grandparent" | "parent" | "child";
type Phase = "idle" | "recording" | "preview" | "sending" | "done" | "error";

const MAX_SECONDS = 60;
const bnNum = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const fmtTime = (s: number) => `${bnNum(Math.floor(s / 60))}:${bnNum(s % 60).padStart(2, "০")}`;

const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4", // Safari / iOS (AAC)
  "audio/ogg;codecs=opus",
  "audio/ogg",
];
function pickMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  return MIME_CANDIDATES.find((m) => {
    try { return MediaRecorder.isTypeSupported(m); } catch { return false; }
  }) ?? "";
}
function extFor(mime: string): string {
  if (mime.includes("mp4")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mpeg")) return "mp3";
  return "webm";
}
function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|Twitter/i.test(navigator.userAgent);
}

const inputCls =
  "w-full min-h-[56px] rounded-2xl border-2 border-emerald-900/15 bg-white px-4 py-3 text-lg text-emerald-950 placeholder:text-emerald-900/40 focus:border-emerald-700 focus:outline-none";
const labelCls = "block font-bold text-emerald-950 mb-1.5 text-base";

export default function Recorder({ conceptId, variantId, districtId, onDone }: RecorderProps) {
  const [voiceType, setVoiceType] = useState<VoiceType | null>(null);
  const [speakerName, setSpeakerName] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("elder");
  const [gender, setGender] = useState<Gender>("male");
  const [occupation, setOccupation] = useState("");
  const [generation, setGeneration] = useState<Generation>("grandparent");
  const [district, setDistrict] = useState(districtId ?? "");
  const [conceptText, setConceptText] = useState("");
  const [wordText, setWordText] = useState("");
  const [consent, setConsent] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [error, setError] = useState("");
  const [deleteCode, setDeleteCode] = useState("");
  const [serverMsg, setServerMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [inApp] = useState(isInAppBrowser);
  const [supported] = useState(
    () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined",
  );

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mimeRef = useRef<string>("");

  const sortedDistricts = useMemo(
    () => [...districts].sort((a, b) => a.nameBn.localeCompare(b.nameBn, "bn")),
    [],
  );

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    cancelAnimationFrame(rafRef.current);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (audioCtxRef.current) { void audioCtxRef.current.close().catch(() => undefined); audioCtxRef.current = null; }
  }, []);

  useEffect(() => () => {
    stopStream();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [stopStream, previewUrl]);

  const chooseVoice = (v: VoiceType) => {
    setVoiceType(v);
    setGender(v === "dada" ? "male" : "female");
    setError("");
  };

  /* ---------- waveform ---------- */
  const drawWave = useCallback((analyser: AnalyserNode) => {
    const canvas = canvasRef.current;
    const ctx2d = canvas?.getContext("2d");
    if (!canvas || !ctx2d) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = 42;
    const render = () => {
      analyser.getByteFrequencyData(data);
      const { width, height } = canvas;
      ctx2d.clearRect(0, 0, width, height);
      const barW = width / bars;
      for (let i = 0; i < bars; i++) {
        const v = data[Math.floor((i / bars) * data.length * 0.72)] / 255;
        const h = Math.max(4, v * (height - 8));
        ctx2d.fillStyle = v > 0.72 ? "#b91c4c" : "#047857";
        const x = i * barW + barW * 0.18;
        const y = (height - h) / 2;
        ctx2d.beginPath();
        ctx2d.roundRect(x, y, barW * 0.64, h, 4);
        ctx2d.fill();
      }
      rafRef.current = requestAnimationFrame(render);
    };
    render();
  }, []);

  /* ---------- recording ---------- */
  const startRecording = async () => {
    setError("");
    if (!voiceType) { setError("আগে ঠিক করুন — দাদার কণ্ঠ, নাকি দাদির কণ্ঠ? উপরের কার্ডে চাপ দিন।"); return; }
    if (!supported) {
      setError("এই ব্রাউজারে রেকর্ড করা যাচ্ছে না। Chrome বা Safari ব্রাউজারে এই পেজটি খুলুন।");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      const mime = pickMimeType();
      mimeRef.current = mime;
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mimeRef.current = rec.mimeType || mime || "audio/webm";
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const b = new Blob(chunksRef.current, { type: mimeRef.current });
        stopStream();
        if (b.size === 0) {
          setPhase("idle");
          setError("কিছুই রেকর্ড হয়নি। মাইক্রোফোনের কাছে মুখ নিয়ে আবার চেষ্টা করুন।");
          return;
        }
        setBlob(b);
        setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(b); });
        setPhase("preview");
      };
      recorderRef.current = rec;
      rec.start(250);
      setSeconds(0);
      setPhase("recording");
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) {
            if (recorderRef.current?.state === "recording") recorderRef.current.stop();
            return MAX_SECONDS;
          }
          return s + 1;
        });
      }, 1000);
      // live waveform (best-effort; recording continues without it)
      try {
        const AC = window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) {
          const actx = new AC();
          audioCtxRef.current = actx;
          const analyser = actx.createAnalyser();
          analyser.fftSize = 256;
          actx.createMediaStreamSource(stream).connect(analyser);
          drawWave(analyser);
        }
      } catch { /* waveform is decorative */ }
    } catch (err) {
      stopStream();
      const name = err instanceof DOMException ? err.name : "";
      setError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজারের ঠিকানার পাশের তালা/সেটিংস থেকে মাইক্রোফোন চালু করে আবার চেষ্টা করুন।"
          : name === "NotFoundError"
            ? "কোনো মাইক্রোফোন পাওয়া যায়নি। হেডফোনের মাইক লাগিয়ে আবার চেষ্টা করুন।"
            : "রেকর্ড শুরু করা গেল না। আবার চেষ্টা করুন, অথবা অন্য ব্রাউজারে খুলুন।",
      );
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const reRecord = () => {
    setBlob(null);
    setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return ""; });
    setSeconds(0);
    setPhase("idle");
    setError("");
  };

  /* ---------- validation + submit ---------- */
  const validate = (): string => {
    if (!voiceType) return "আগে দাদার কণ্ঠ / দাদির কণ্ঠ কার্ডটি বেছে নিন।";
    if (!speakerName.trim()) return "যিনি বলছেন, তাঁর নাম লিখুন।";
    if (!district) return "জেলা বেছে নিন।";
    if (!conceptId && !conceptText.trim()) return "কোন শব্দ/বিষয়ের কথা বলছেন, তা লিখুন (যেমন: পানি)।";
    if (!variantId && !wordText.trim()) return "আপনাদের এলাকায় শব্দটি যেভাবে বলেন, সেভাবে লিখুন।";
    if (!blob) return "আগে কণ্ঠ রেকর্ড করুন।";
    if (!consent) return "সম্মতির ঘরে টিক দিন — সম্মতি ছাড়া কণ্ঠ প্রকাশ করা যাবে না।";
    if (ageGroup === "child" && !guardianConsent)
      return "শিশুর কণ্ঠের জন্য অভিভাবকের সম্মতির ঘরেও টিক দিন।";
    return "";
  };

  const submit = async () => {
    const problem = validate();
    if (problem) { setError(problem); return; }
    if (!blob || !voiceType) return;
    setError("");
    setPhase("sending");
    const fd = new FormData();
    fd.append("audio", blob, `harano-shobdo-${voiceType}.${extFor(mimeRef.current || blob.type)}`);
    fd.append("voiceType", voiceType);
    fd.append("speakerName", speakerName.trim());
    fd.append("ageGroup", ageGroup);
    fd.append("gender", gender);
    fd.append("occupation", occupation.trim());
    fd.append("generation", generation);
    fd.append("districtId", district);
    if (conceptId) fd.append("conceptId", conceptId);
    else fd.append("conceptText", conceptText.trim());
    if (variantId) fd.append("variantId", variantId);
    else fd.append("wordText", wordText.trim());
    fd.append("consent", "true");
    if (ageGroup === "child") fd.append("guardianConsent", "true");
    fd.append("durationSeconds", String(seconds));
    try {
      const res = await fetch("/api/recordings", { method: "POST", body: fd });
      const json = (await res.json().catch(() => null)) as
        { ok?: boolean; deleteCode?: string; message?: string } | null;
      if (!res.ok || !json?.ok) {
        throw new Error(json?.message || "সার্ভারে পাঠানো যায়নি।");
      }
      setDeleteCode(json.deleteCode ?? "");
      const msg = json.message ||
        "ধন্যবাদ! আপনার কণ্ঠ জমা পড়েছে। যাচাই (moderation) শেষে উঠানে শোনা যাবে।";
      setServerMsg(msg);
      setPhase("done");
      onDone?.(msg);
    } catch (err) {
      setPhase("error");
      setError(
        err instanceof Error && err.message
          ? `${err.message} ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন — রেকর্ডিংটি হারায়নি।`
          : "পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন — রেকর্ডিংটি হারায়নি।",
      );
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(deleteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard unavailable — code stays visible */ }
  };

  const resetAll = () => {
    reRecord();
    setDeleteCode("");
    setServerMsg("");
    setConsent(false);
    setGuardianConsent(false);
    setPhase("idle");
  };

  /* ---------- success screen ---------- */
  if (phase === "done") {
    return (
      <section aria-label="কণ্ঠ জমা হয়েছে" className="w-full max-w-2xl mx-auto bg-emerald-50 border-2 border-emerald-700/30 rounded-3xl p-6 text-center space-y-4">
        <p className="text-5xl" aria-hidden>🌾</p>
        <h2 className="text-2xl font-bold text-emerald-950">কণ্ঠ জমা পড়েছে!</h2>
        <p className="text-lg text-emerald-950/85">{serverMsg}</p>
        <p className="text-emerald-950/75">
          আপনার কণ্ঠ এখন <strong>যাচাইয়ের অপেক্ষায় (pending moderation)</strong> আছে।
          অনুমোদন পেলেই জেলার উঠানে দাদা-দাদির মুখে শোনা যাবে।
        </p>
        {deleteCode && (
          <div className="bg-white rounded-2xl ring-1 ring-emerald-900/15 px-4 py-4">
            <p className="font-bold text-emerald-950">মুছে ফেলার কোড (delete code)</p>
            <p className="text-3xl font-mono font-bold tracking-widest my-2 select-all">{deleteCode}</p>
            <p className="text-sm text-emerald-900/70 mb-3">
              এই কোডটি লিখে রাখুন বা স্ক্রিনশট নিন। পরে কণ্ঠটি মুছতে চাইলে এই কোড লাগবে — এটি আর দেখানো হবে না।
            </p>
            <button type="button" onClick={() => void copyCode()}
              className="min-h-[52px] px-6 rounded-full bg-emerald-800 text-white font-bold active:scale-95">
              {copied ? "✓ কপি হয়েছে" : "📋 কোড কপি করুন"}
            </button>
          </div>
        )}
        <button type="button" onClick={resetAll}
          className="min-h-[56px] px-7 rounded-full bg-amber-400 text-amber-950 font-bold text-lg active:scale-95">
          🎙️ আরেকটি কণ্ঠ পাঠান
        </button>
      </section>
    );
  }

  const recording = phase === "recording";
  const sending = phase === "sending";

  const stepNow = !voiceType ? 1 : phase === "preview" || phase === "sending" || phase === "error" ? 3 : 2;
  return (
    <section aria-label="কণ্ঠ রেকর্ড করুন" className="w-full max-w-2xl mx-auto space-y-5">
      <ol className="flex items-center gap-2" aria-label="রেকর্ডিংয়ের ধাপ">
        {["কার কণ্ঠ","তথ্য ও রেকর্ড","শুনে পাঠান"].map((label,i)=>{
          const n=i+1; const state=n<stepNow?"done":n===stepNow?"now":"todo";
          return <li key={label} className="flex items-center gap-2 flex-1" aria-current={state==="now"?"step":undefined}>
            <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full font-bold shrink-0 ${
              state==="done"?"bg-emerald-700 text-white":state==="now"?"bg-amber-400 text-amber-950 ring-4 ring-amber-200":"bg-emerald-900/10 text-emerald-900/60"}`}>
              {state==="done"?"✓":bnNum(n)}</span>
            <span className={`text-sm sm:text-base ${state==="now"?"font-bold text-emerald-950":"text-emerald-900/65"}`}>{label}</span>
            {n<3&&<span className="flex-1 h-1 rounded bg-emerald-900/15" aria-hidden/>}
          </li>;})}
      </ol>
      {recording && <p role="status" className="text-center font-bold text-rose-700">
        🔴 রেকর্ড হচ্ছে · {fmtTime(seconds)} / {fmtTime(MAX_SECONDS)} — বাকি {fmtTime(MAX_SECONDS-seconds)}</p>}
      {inApp && (
        <div role="alert" className="bg-amber-50 border-2 border-amber-400 rounded-3xl p-5 text-amber-950 space-y-2">
          <p className="font-bold text-lg">📱 আপনি Facebook / Messenger অ্যাপের ভেতর থেকে এসেছেন</p>
          <p>
            অ্যাপের ভেতরের ব্রাউজারে মাইক্রোফোন প্রায়ই কাজ করে না। ভালোভাবে রেকর্ড করতে —
            উপরের <strong>⋯ (তিন দাগ)</strong> মেনুতে চাপ দিয়ে <strong>“ব্রাউজারে খুলুন / Open in Browser”</strong> বেছে নিন,
            তারপর Chrome বা Safari-তে এই পেজ থেকে রেকর্ড করুন। তবু এখানেই চেষ্টা করতে চাইলে নিচে এগিয়ে যান।
          </p>
        </div>
      )}
      {!supported && (
        <div role="alert" className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-5 text-rose-950">
          <p className="font-bold text-lg">এই ব্রাউজারে রেকর্ড করা যাচ্ছে না</p>
          <p>Chrome (Android/কম্পিউটার) বা Safari (iPhone) ব্রাউজারে এই পেজটি খুলে আবার চেষ্টা করুন।</p>
        </div>
      )}

      {/* ধাপ ১ — বাধ্যতামূলক কার্ড */}
      <fieldset>
        <legend className="text-xl font-bold text-emerald-950 mb-2">
          ধাপ ১ · কার কণ্ঠে বলবেন? <span className="text-rose-700">*</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button type="button" onClick={() => chooseVoice("dada")} aria-pressed={voiceType === "dada"}
            className={`min-h-[132px] rounded-3xl p-5 text-left ring-4 transition active:scale-[0.99] ${
              voiceType === "dada" ? "bg-emerald-800 text-white ring-emerald-600" : "bg-white text-emerald-950 ring-emerald-900/10"}`}>
            <span className="text-5xl block" aria-hidden>👴</span>
            <span className="block text-2xl font-bold mt-2">ছেলে: দাদার কণ্ঠ</span>
            <span className={`block mt-1 ${voiceType === "dada" ? "text-emerald-100" : "text-emerald-900/65"}`}>
              দাদা / নানা / বয়স্ক পুরুষের মুখের ভাষা
            </span>
            {voiceType === "dada" && <span className="block mt-2 font-bold">✓ বেছে নিয়েছেন</span>}
          </button>
          <button type="button" onClick={() => chooseVoice("dadi")} aria-pressed={voiceType === "dadi"}
            className={`min-h-[132px] rounded-3xl p-5 text-left ring-4 transition active:scale-[0.99] ${
              voiceType === "dadi" ? "bg-rose-800 text-white ring-rose-500" : "bg-white text-emerald-950 ring-emerald-900/10"}`}>
            <span className="text-5xl block" aria-hidden>👵</span>
            <span className="block text-2xl font-bold mt-2">মেয়ে: দাদির কণ্ঠ</span>
            <span className={`block mt-1 ${voiceType === "dadi" ? "text-rose-100" : "text-emerald-900/65"}`}>
              দাদি / নানি / বয়স্ক নারীর মুখের ভাষা
            </span>
            {voiceType === "dadi" && <span className="block mt-2 font-bold">✓ বেছে নিয়েছেন</span>}
          </button>
        </div>
        {!voiceType && (
          <p className="mt-2 text-emerald-900/75">কার্ড না বাছলে রেকর্ড শুরু হবে না — আগে ঠিক করুন কার মুখে শব্দটি শোনা যাবে।</p>
        )}
      </fieldset>

      {/* ধাপ ২ — তথ্য */}
      <fieldset disabled={!voiceType || recording || sending}
        className={!voiceType ? "opacity-45 pointer-events-none" : undefined}>
        <legend className="text-xl font-bold text-emerald-950 mb-2">ধাপ ২ · যিনি বলছেন তাঁর তথ্য</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hs-speaker" className={labelCls}>বক্তার নাম <span className="text-rose-700">*</span></label>
            <input id="hs-speaker" className={inputCls} value={speakerName} maxLength={80}
              onChange={(e) => setSpeakerName(e.target.value)} placeholder="যেমন: মোঃ আব্দুল করিম" autoComplete="name" />
          </div>
          <div>
            <label htmlFor="hs-district" className={labelCls}>জেলা <span className="text-rose-700">*</span></label>
            <select id="hs-district" className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">— জেলা বেছে নিন —</option>
              {sortedDistricts.map((d) => (
                <option key={d.id} value={d.id}>{d.nameBn} ({d.nameEn})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hs-age" className={labelCls}>বয়সের দল</label>
            <select id="hs-age" className={inputCls} value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}>
              <option value="child">শিশু (১৮ বছরের নিচে)</option>
              <option value="young">তরুণ / তরুণী</option>
              <option value="middle">মধ্যবয়সী</option>
              <option value="elder">প্রবীণ (দাদা-দাদি বয়সী)</option>
            </select>
          </div>
          <div>
            <label htmlFor="hs-gender" className={labelCls}>লিঙ্গ</label>
            <select id="hs-gender" className={inputCls} value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="male">পুরুষ</option>
              <option value="female">নারী</option>
              <option value="other">অন্যান্য / বলতে চাই না</option>
            </select>
          </div>
          <div>
            <label htmlFor="hs-occ" className={labelCls}>পেশা</label>
            <input id="hs-occ" className={inputCls} value={occupation} maxLength={80}
              onChange={(e) => setOccupation(e.target.value)} placeholder="যেমন: কৃষক, গৃহিণী, শিক্ষক" />
          </div>
          <div>
            <label htmlFor="hs-gen" className={labelCls}>কোন প্রজন্মের ভাষা?</label>
            <select id="hs-gen" className={inputCls} value={generation}
              onChange={(e) => setGeneration(e.target.value as Generation)}>
              <option value="grandparent">দাদা-দাদির প্রজন্ম</option>
              <option value="parent">বাবা-মায়ের প্রজন্ম</option>
              <option value="child">সন্তানদের প্রজন্ম</option>
            </select>
          </div>
          {!conceptId && (
            <div>
              <label htmlFor="hs-concept" className={labelCls}>মূল শব্দ / বিষয় <span className="text-rose-700">*</span></label>
              <input id="hs-concept" className={inputCls} value={conceptText} maxLength={80}
                onChange={(e) => setConceptText(e.target.value)} placeholder="যেমন: পানি" />
            </div>
          )}
          {!variantId && (
            <div>
              <label htmlFor="hs-word" className={labelCls}>আপনাদের এলাকায় যেভাবে বলেন <span className="text-rose-700">*</span></label>
              <input id="hs-word" className={inputCls} value={wordText} maxLength={80}
                onChange={(e) => setWordText(e.target.value)} placeholder="যেমন: হানি / পাইন" />
            </div>
          )}
        </div>
      </fieldset>

      {/* ধাপ ৩ — রেকর্ড */}
      <div className={!voiceType ? "opacity-45 pointer-events-none" : undefined}>
        <h3 className="text-xl font-bold text-emerald-950 mb-2">ধাপ ৩ · কণ্ঠ রেকর্ড করুন</h3>
        <p className="text-emerald-900/80 mb-3">
          শান্ত জায়গায়, ফোন মুখের কাছে ধরে শব্দটি পরিষ্কার করে বলুন — চাইলে একটি ছোট বাক্যেও বলতে পারেন।
          সর্বোচ্চ {bnNum(MAX_SECONDS)} সেকেন্ড।
        </p>

        <div className="bg-emerald-950 rounded-3xl p-4">
          <canvas ref={canvasRef} width={640} height={96} className="w-full h-24 block" aria-hidden />
          <p className="text-center text-emerald-100 text-lg font-bold mt-1" aria-live="polite">
            {recording
              ? `🔴 রেকর্ড হচ্ছে… ${fmtTime(seconds)} / ${fmtTime(MAX_SECONDS)}`
              : phase === "preview" || phase === "error"
                ? `✓ রেকর্ড হয়েছে (${fmtTime(seconds)}) — শুনে দেখুন`
                : "প্রস্তুত"}
          </p>
          {recording && (
            <div className="h-2.5 bg-emerald-900 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-rose-500 transition-all duration-1000"
                style={{ width: `${(seconds / MAX_SECONDS) * 100}%` }} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {!recording && phase !== "preview" && phase !== "error" && (
            <button type="button" onClick={() => void startRecording()} disabled={!voiceType || !supported}
              className="min-h-[68px] px-9 rounded-full bg-rose-700 text-white text-xl font-bold shadow-lg active:scale-95 disabled:opacity-50">
              🎙️ রেকর্ড শুরু করুন
            </button>
          )}
          {recording && (
            <button type="button" onClick={stopRecording}
              className="min-h-[68px] px-9 rounded-full bg-emerald-800 text-white text-xl font-bold shadow-lg active:scale-95 animate-pulse">
              ⏹ থামান ({fmtTime(seconds)})
            </button>
          )}
          {(phase === "preview" || phase === "error") && (
            <button type="button" onClick={reRecord} disabled={sending}
              className="min-h-[60px] px-7 rounded-full bg-white ring-2 ring-emerald-900/20 text-emerald-950 text-lg font-bold active:scale-95 disabled:opacity-50">
              ↺ আবার রেকর্ড করুন
            </button>
          )}
        </div>

        {previewUrl && (phase === "preview" || phase === "error" || sending) && (
          <div className="mt-4 bg-white rounded-2xl ring-1 ring-emerald-900/10 p-4">
            <p className="font-bold text-emerald-950 mb-2">▶ নিজের কণ্ঠ শুনে দেখুন</p>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <audio controls src={previewUrl} className="w-full min-h-[52px]" preload="metadata" />
          </div>
        )}
      </div>

      {/* সম্মতি */}
      <div className={`space-y-3 ${!voiceType ? "opacity-45 pointer-events-none" : ""}`}>
        <label className="flex gap-3 items-start bg-white rounded-2xl ring-1 ring-emerald-900/10 p-4 cursor-pointer min-h-[64px]">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-7 w-7 shrink-0 accent-emerald-800" />
          <span className="text-emerald-950">
            <strong>সম্মতি দিচ্ছি</strong> — এই কণ্ঠ হারানো শব্দ আর্কাইভে প্রকাশ করা যাবে। যিনি বলেছেন, তাঁর অনুমতি নিয়েই পাঠাচ্ছি। <span className="text-rose-700">*</span>
          </span>
        </label>
        {ageGroup === "child" && (
          <label className="flex gap-3 items-start bg-amber-50 rounded-2xl ring-1 ring-amber-400 p-4 cursor-pointer min-h-[64px]">
            <input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)}
              className="mt-1 h-7 w-7 shrink-0 accent-amber-700" />
            <span className="text-amber-950">
              <strong>অভিভাবকের সম্মতি</strong> — বক্তা শিশু; আমি তাঁর অভিভাবক/অনুমতিপ্রাপ্ত এবং এই কণ্ঠ প্রকাশে সম্মতি দিচ্ছি। <span className="text-rose-700">*</span>
            </span>
          </label>
        )}
      </div>

      {error && (
        <p role="alert" className="bg-rose-50 border border-rose-300 text-rose-950 rounded-2xl px-4 py-3 text-lg">
          ⚠️ {error}
        </p>
      )}

      <button type="button" onClick={() => void submit()}
        disabled={!voiceType || recording || sending || !blob}
        className="w-full min-h-[68px] rounded-full bg-emerald-800 text-white text-xl font-bold shadow-lg active:scale-[0.99] disabled:opacity-45">
        {sending ? "⏳ পাঠানো হচ্ছে… একটু অপেক্ষা করুন"
          : phase === "error" ? "↻ আবার পাঠানোর চেষ্টা করুন"
          : "🌾 কণ্ঠ জমা দিন"}
      </button>
      <p className="text-center text-sm text-emerald-900/65">
        জমা দেওয়ার পর কণ্ঠটি যাচাই (moderation) শেষে প্রকাশ পাবে। লগইন লাগবে না।
      </p>
    </section>
  );
}
