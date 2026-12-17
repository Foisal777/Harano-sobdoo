"use client";

/**
 * Courtyard — হারানো শব্দের প্রাণ: গ্রামের উঠানে দাদা-দাদির মুখে আঞ্চলিক শব্দ।
 * Procedural SVG scene (no external assets), terrain templates, era slider,
 * live weather overlay, day/night by Asia/Dhaka time, lip-sync from real
 * audio amplitude (WebAudio AnalyserNode) or simulated amplitude for the
 * clearly-labelled TTS demo voice. Audio only ever starts after a tap.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { District, Recording, Terrain, Variant, VoiceType } from "../lib/types";

export interface CourtyardProps {
  district: District;
  variant?: Variant;
  recordings: Recording[];
}

type Era = 0 | 1 | 2 | 3; // ১৯৫২ · ১৯৭১ · আজ · ২১০০
type Quality = "high" | "lite" | "2.5d";
type WeatherKind = "rain" | "fog" | "cloud" | "clear";
interface Weather { labelBn: string; kind: WeatherKind; tempC?: number }

const ERA_LABELS = ["১৯৫২", "১৯৭১", "আজ", "২১০০"] as const;
const bnNum = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** Deterministic firefly field (no Math.random → no hydration mismatch). */
const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({
  x: 40 + ((i * 173) % 720),
  y: 210 + ((i * 97) % 230),
  d: (i % 7) * 0.9,
  s: 2 + (i % 3),
}));
const RAIN = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 61) % 820,
  d: (i % 10) * 0.13,
  o: 0.25 + (i % 5) * 0.12,
}));
const STARS = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 137) % 800,
  y: (i * 53) % 190,
  r: 0.8 + (i % 3) * 0.5,
}));

function dhakaHour(): number {
  try {
    const h = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka", hour: "numeric", hour12: false,
    }).format(new Date());
    return parseInt(h, 10) % 24;
  } catch {
    return new Date().getHours();
  }
}

/* ------------------------------------------------------------------ */
/* Terrain backdrops — simple layered variations behind the courtyard  */
/* ------------------------------------------------------------------ */
function TerrainBackdrop({ terrain, night, era }: { terrain: Terrain; night: boolean; era: Era }) {
  const far = night ? "#1d2b3a" : "#a8c8a0";
  const mid = night ? "#24382e" : "#7fae74";
  const water = night ? "#1c3a4d" : "#7fc4d8";
  const sand = night ? "#4a4234" : "#e8d9ae";
  switch (terrain) {
    case "haor":
      return (<g>
        <rect x="0" y="238" width="800" height="80" fill={water} opacity="0.85" />
        {[258, 278, 298].map((y) => <path key={y} d={`M0 ${y} Q 100 ${y - 6} 200 ${y} T 400 ${y} T 600 ${y} T 800 ${y}`} stroke="#ffffff" strokeOpacity="0.35" fill="none" strokeWidth="2" />)}
        <path d="M600 268 q40 14 92 0 l-14 16 h-64 z" fill="#6b4a2b" /><rect x="640" y="238" width="4" height="32" fill="#54381f" />
        <path d="M644 238 l34 26 h-34z" fill={night ? "#cfd8dc" : "#fff8e1"} opacity="0.9" />
        <ellipse cx="120" cy="252" rx="90" ry="10" fill={mid} /><ellipse cx="700" cy="246" rx="110" ry="9" fill={mid} />
      </g>);
    case "tea-garden":
      return (<g>
        {[0, 1, 2, 3].map((r) => (
          <path key={r} d={`M0 ${250 + r * 22} Q 200 ${228 + r * 22} 420 ${248 + r * 22} T 800 ${240 + r * 22} V340 H0 Z`}
            fill={r % 2 ? mid : far} opacity={0.75 + r * 0.08} />
        ))}
        {[0, 1, 2, 3].map((r) => [60, 170, 300, 470, 610, 730].map((x) => (
          <circle key={`${r}-${x}`} cx={x + r * 14} cy={252 + r * 22} r={9 - r} fill={night ? "#2e4a38" : "#4e8a4c"} />
        )))}
      </g>);
    case "hills":
      return (<g>
        <path d="M0 320 L120 190 L260 300 L400 170 L560 300 L680 210 L800 310 V340 H0Z" fill={far} />
        <path d="M0 340 L180 240 L340 330 L520 235 L800 335 V360 H0Z" fill={mid} />
        {[150, 420, 660].map((x) => <path key={x} d={`M${x} 262 l14 -34 l14 34z`} fill={night ? "#1e3329" : "#3f7a4e"} />)}
      </g>);
    case "char":
      return (<g>
        <rect x="0" y="252" width="800" height="66" fill={water} opacity="0.8" />
        <path d="M0 300 Q 260 262 520 296 T 800 292 V340 H0Z" fill={sand} />
        {[90, 240, 560, 700].map((x) => (<g key={x} stroke={night ? "#3d5a43" : "#6da05e"} strokeWidth="3" fill="none">
          <path d={`M${x} 300 q-4 -26 -12 -36`} /><path d={`M${x} 300 q2 -28 0 -40`} /><path d={`M${x} 300 q8 -24 16 -32`} /></g>))}
      </g>);
    case "coast":
      return (<g>
        <rect x="0" y="240" width="800" height="72" fill={night ? "#17394f" : "#4fa8c9"} />
        {[262, 286, 308].map((y) => <path key={y} d={`M0 ${y} q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0`} stroke="#fff" strokeOpacity="0.55" fill="none" strokeWidth="3" />)}
        <path d="M0 318 Q 400 296 800 318 V345 H0Z" fill={sand} />
        <path d="M96 262 q30 10 66 0 l-10 12 h-46z" fill="#7a4a24" />
      </g>);
    case "sundarbans":
      return (<g>
        <rect x="0" y="282" width="800" height="46" fill={water} opacity="0.75" />
        {[30, 110, 190, 610, 690, 765].map((x) => (<g key={x}>
          <path d={`M${x} 300 q-16 -34 -26 -44 M${x} 300 q0 -40 2 -56 M${x} 300 q16 -34 28 -42`} stroke="#4a3826" strokeWidth="5" fill="none" />
          <ellipse cx={x} cy={228} rx="46" ry="34" fill={night ? "#1e3a2c" : "#35684a"} />
          <ellipse cx={x - 24} cy={244} rx="30" ry="22" fill={night ? "#274a37" : "#437d57"} />
        </g>))}
      </g>);
    case "river":
      return (<g>
        <path d="M0 258 Q 300 232 520 256 T 800 248 V322 Q 480 300 200 318 T 0 316Z" fill={water} opacity="0.85" />
        <path d="M540 272 q44 16 104 0 l-16 18 h-72z" fill="#6b4a2b" />
        <path d="M592 272 v-40 l38 34z" fill={night ? "#cfd8dc" : "#fff3d6"} />
        <ellipse cx="110" cy="250" rx="130" ry="14" fill={mid} /><ellipse cx="720" cy="244" rx="110" ry="12" fill={far} />
      </g>);
    case "city":
      return (<g fill={night ? "#26313f" : "#b9c4c9"}>
        {[[0, 150, 70], [78, 110, 56], [142, 180, 64], [560, 130, 62], [630, 95, 54], [692, 165, 70], [760, 120, 48]].map(([x, y, w], i) => (
          <g key={i}><rect x={x} y={y} width={w} height={330 - y} rx="3" />
            {night && [0, 1, 2, 3].map((r) => [0, 1].map((c) => (
              <rect key={`${r}-${c}`} x={x + 10 + c * (w / 2)} y={y + 16 + r * 30} width="10" height="13" fill="#ffd97a" opacity={0.55 + ((i + r + c) % 3) * 0.2} />
            )))}</g>
        ))}
        {era === 3 && <g stroke="#8fd8ff" strokeWidth="2" opacity="0.8"><path d="M120 120 q60 -26 130 0" fill="none" /><circle cx="185" cy="104" r="5" fill="#8fd8ff" /></g>}
      </g>);
    case "paddy":
      return (<g>
        <path d="M0 262 H800 V340 H0Z" fill={night ? "#274433" : "#8fce6e"} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 150 - 60} 340 L${330 + i * 26} 262`} stroke={night ? "#33573f" : "#6fb84f"} strokeWidth="7" />)}
        {[282, 302, 324].map((y) => <path key={y} d={`M0 ${y} H800`} stroke={night ? "#1f3829" : "#79c25c"} strokeWidth="4" />)}
        <ellipse cx="690" cy="256" rx="120" ry="12" fill={far} />
      </g>);
    case "barind":
      return (<g>
        <path d="M0 272 Q 260 240 520 266 T 800 258 V340 H0Z" fill={night ? "#4d3628" : "#c98a5a"} />
        <path d="M0 306 Q 300 282 800 302 V345 H0Z" fill={night ? "#5a4030" : "#dca06e"} />
        {[120, 660, 740].map((x) => (<g key={x}>
          <path d={`M${x} 286 q4 -52 -6 -84`} stroke="#6b4a2b" strokeWidth="7" fill="none" />
          {[-50, -26, 0, 26, 50].map((a) => <path key={a} d={`M${x - 6} 202 q${a} -22 ${a * 1.7} 6`} stroke={night ? "#2e4a38" : "#4e8a4c"} strokeWidth="5" fill="none" />)}
        </g>))}
      </g>);
    case "old-town":
      return (<g>
        {[[0, "#c9a189"], [86, "#b98d74"], [618, "#c4a58e"], [706, "#ad8268"]].map(([x, c], i) => (
          <g key={i}><rect x={Number(x)} y={196} width="88" height="140" fill={night ? "#3a3230" : String(c)} />
            <path d={`M${Number(x) + 14} 336 v-52 a16 16 0 0 1 32 0 v52z`} fill={night ? "#241f1e" : "#7a5a44"} />
            <path d={`M${Number(x) + 52} 262 v-34 a12 12 0 0 1 24 0 v34z`} fill={night ? "#ffd97a" : "#5d4634"} opacity={night ? 0.85 : 1} />
            <rect x={Number(x)} y={188} width="88" height="10" fill={night ? "#2c2624" : "#8a6a52"} /></g>
        ))}
      </g>);
    case "village":
    default:
      return (<g>
        <path d="M0 292 Q 200 252 420 284 T 800 278 V345 H0Z" fill={far} />
        <path d="M0 318 Q 280 288 560 312 T 800 308 V350 H0Z" fill={mid} />
        {[70, 730].map((x) => (<g key={x}><rect x={x - 4} y={252} width="8" height="42" fill="#5d4630" />
          <ellipse cx={x} cy={232} rx="42" ry="32" fill={night ? "#24402f" : "#5d9a58"} /></g>))}
      </g>);
  }
}

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */
function Dada({ speaking, mouthRef }: { speaking: boolean; mouthRef: React.RefObject<SVGEllipseElement | null> }) {
  return (
    <g className={speaking ? "hs-speaking" : undefined} transform="translate(318 300)">
      {/* লাঠি */}
      <path d="M52 62 q14 -4 10 -22" stroke="#7a5230" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M52 62 L60 138" stroke="#7a5230" strokeWidth="6" strokeLinecap="round" />
      {/* লুঙ্গি (চেক) */}
      <path d="M-26 66 h52 l8 72 h-68z" fill="url(#hs-lungi)" stroke="#2e5e4e" strokeWidth="2" />
      <path d="M-26 66 h52 l2 12 h-56z" fill="#2e5e4e" opacity="0.55" />
      {/* পা ও স্যান্ডেল */}
      <rect x="-20" y="136" width="11" height="16" rx="4" fill="#a9744f" />
      <rect x="10" y="136" width="11" height="16" rx="4" fill="#a9744f" />
      <ellipse cx="-14" cy="155" rx="15" ry="5" fill="#5d4630" /><ellipse cx="17" cy="155" rx="15" ry="5" fill="#5d4630" />
      <g className="hs-breathe">
        {/* পাঞ্জাবি */}
        <path d="M-30 70 q-4 -58 14 -72 h32 q18 14 14 72z" fill="#f3ead2" stroke="#cbbd97" strokeWidth="2" />
        <path d="M0 -2 v66" stroke="#cbbd97" strokeWidth="2" />
        {[-0, 16, 32, 48].map((y) => <circle key={y} cx="0" cy={8 + y} r="2.4" fill="#8a7a52" />)}
        {/* গামছা কাঁধে */}
        <path d="M-30 -2 q-8 40 2 76 l16 -4 q-8 -38 -4 -70z" fill="url(#hs-gamchha)" opacity="0.95" />
        {/* বাঁ হাত */}
        <path d="M-28 4 q-20 26 -14 54" stroke="#efe3c4" strokeWidth="15" fill="none" strokeLinecap="round" />
        <circle cx="-41" cy="62" r="8" fill="#a9744f" />
        {/* ডান হাত — কথা বললে নড়ে */}
        <g className="hs-arm" style={{ transformOrigin: "26px 2px" }}>
          <path d="M27 2 q22 22 25 58" stroke="#efe3c4" strokeWidth="15" fill="none" strokeLinecap="round" />
          <circle cx="53" cy="64" r="8.5" fill="#a9744f" />
        </g>
        {/* মাথা */}
        <circle cx="0" cy="-34" r="27" fill="#b9835a" />
        {/* সাদা দাড়ি */}
        <path d="M-24 -26 q-4 44 24 52 q28 -8 24 -52 q-12 12 -24 12 q-12 0 -24 -12z" fill="#f5f2ea" />
        {/* টুপি */}
        <path d="M-26 -44 a27 27 0 0 1 52 0 l0 6 h-52z" fill="#fdfbf4" stroke="#d8d2c0" strokeWidth="2" />
        {[-16, -8, 0, 8, 16].map((x) => <circle key={x} cx={x} cy="-52" r="2" fill="#cfc7ac" />)}
        {/* চশমা ও চোখ */}
        <g className="hs-eyes" style={{ transformOrigin: "0px -36px" }}>
          <circle cx="-11" cy="-36" r="3.2" fill="#26221c" /><circle cx="11" cy="-36" r="3.2" fill="#26221c" />
        </g>
        <circle cx="-11" cy="-36" r="9" fill="none" stroke="#4a4033" strokeWidth="2.2" />
        <circle cx="11" cy="-36" r="9" fill="none" stroke="#4a4033" strokeWidth="2.2" />
        <path d="M-2 -36 h4 M-20 -38 l-6 -3 M20 -38 l6 -3" stroke="#4a4033" strokeWidth="2.2" />
        <path d="M-19 -49 q8 -4 15 -1 M4 -50 q8 -3 15 1" stroke="#e8e2d2" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M0 -34 q3 8 -1 12" stroke="#96683f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* মুখ — লিপ-সিঙ্ক */}
        <ellipse ref={mouthRef} cx="0" cy="-13" rx="7" ry="4.5" fill="#7c3f36"
          style={{ transformOrigin: "center", transformBox: "fill-box", transform: "scaleY(0.25)" }} />
      </g>
    </g>
  );
}

function Dadi({ speaking, mouthRef }: { speaking: boolean; mouthRef: React.RefObject<SVGEllipseElement | null> }) {
  return (
    <g className={speaking ? "hs-speaking" : undefined} transform="translate(478 302)">
      {/* শাড়ি */}
      <path d="M-30 138 q-6 -86 12 -128 q10 -10 36 0 q18 42 12 128z" fill="#0f766e" />
      <path d="M-30 138 q-6 -86 12 -128 l10 4 q-16 44 -12 124z" fill="#b91c4c" />
      <path d="M-32 128 h64 l2 12 h-68z" fill="#b91c4c" />
      <path d="M-32 128 h64" stroke="#f6c453" strokeWidth="3" />
      {/* আঁচল বুকের ওপর দিয়ে */}
      <path d="M18 -8 q-34 30 -44 74 l20 8 q12 -40 36 -66z" fill="#14919b" opacity="0.92" />
      <path d="M18 -8 q-34 30 -44 74" stroke="#f6c453" strokeWidth="4" fill="none" />
      {/* পা */}
      <ellipse cx="-13" cy="152" rx="14" ry="5" fill="#5d4630" /><ellipse cx="15" cy="152" rx="14" ry="5" fill="#5d4630" />
      <g className="hs-breathe" style={{ animationDelay: "0.7s" }}>
        {/* বাঁ হাত + চুড়ি */}
        <path d="M-24 2 q-22 30 -16 62" stroke="#0d6a62" strokeWidth="15" fill="none" strokeLinecap="round" />
        <circle cx="-39" cy="68" r="8" fill="#a9744f" />
        {[-4, 0, 4].map((o) => <circle key={o} cx={-41 + o * 0.4} cy={56 + o} r="6.5" fill="none" stroke="#f6c453" strokeWidth="2.6" />)}
        {/* ডান হাত — কথা বললে নড়ে */}
        <g className="hs-arm" style={{ transformOrigin: "24px 0px" }}>
          <path d="M24 0 q24 26 20 60" stroke="#0d6a62" strokeWidth="15" fill="none" strokeLinecap="round" />
          <circle cx="44" cy="64" r="8.5" fill="#a9744f" />
          {[-4, 0, 4].map((o) => <circle key={o} cx={45} cy={52 + o} r="6.5" fill="none" stroke="#f6c453" strokeWidth="2.6" />)}
        </g>
        {/* মাথা */}
        <circle cx="0" cy="-36" r="26" fill="#b9835a" />
        {/* খোঁপা */}
        <circle cx="24" cy="-52" r="11" fill="#3a332c" />
        <circle cx="24" cy="-52" r="11" fill="none" stroke="#8a8378" strokeWidth="2" strokeDasharray="4 5" />
        {/* আঁচল মাথার ওপর */}
        <path d="M-27 -40 a27 27 0 0 1 50 -12 q6 26 -4 44 q2 -30 -14 -40 q-20 -10 -32 8z" fill="#0f766e" />
        <path d="M-27 -40 a27 27 0 0 1 50 -12" stroke="#b91c4c" strokeWidth="5" fill="none" />
        <circle cx="0" cy="-52" r="3.4" fill="#b91c4c" />
        {/* চশমা ও চোখ */}
        <g className="hs-eyes" style={{ transformOrigin: "0px -38px", animationDelay: "1.6s" }}>
          <circle cx="-10" cy="-38" r="3.1" fill="#26221c" /><circle cx="11" cy="-38" r="3.1" fill="#26221c" />
        </g>
        <circle cx="-10" cy="-38" r="8.6" fill="none" stroke="#6b4a2b" strokeWidth="2.2" />
        <circle cx="11" cy="-38" r="8.6" fill="none" stroke="#6b4a2b" strokeWidth="2.2" />
        <path d="M-1 -38 h3" stroke="#6b4a2b" strokeWidth="2.2" />
        <path d="M1 -36 q3 7 -1 11" stroke="#96683f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="-24" cy="-28" r="3" fill="#f6c453" /><circle cx="25" cy="-28" r="3" fill="#f6c453" />
        {/* মুখ — লিপ-সিঙ্ক */}
        <ellipse ref={mouthRef} cx="0" cy="-16" rx="6.4" ry="4.2" fill="#8a3b34"
          style={{ transformOrigin: "center", transformBox: "fill-box", transform: "scaleY(0.25)" }} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */
export default function Courtyard({ district, variant, recordings }: CourtyardProps) {
  const [era, setEra] = useState<Era>(2);
  const [quality, setQuality] = useState<Quality>("high");
  const [distance, setDistance] = useState(25); // 0 কাছে … 100 দূরে
  const [current, setCurrent] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [chorus, setChorus] = useState(false);
  const [speaking, setSpeaking] = useState<VoiceType | "both" | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [hour, setHour] = useState<number>(() => dhakaHour());
  const [reducedMotion, setReducedMotion] = useState(false);
  const [notice, setNotice] = useState<string>("");

  const dadaMouth = useRef<SVGEllipseElement | null>(null);
  const dadiMouth = useRef<SVGEllipseElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const pannerRef = useRef<PannerNode | null>(null);
  const sourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const bufferCache = useRef(new Map<string, AudioBuffer>());
  const rafRef = useRef<number>(0);
  const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playTokenRef = useRef(0);

  const night = hour < 6 || hour >= 18;
  const dusk = hour === 17 || hour === 5;
  const isStatic = quality === "2.5d" || reducedMotion;
  const word = variant?.wordBn ?? district.nameBn;
  const active = recordings[Math.min(current, Math.max(0, recordings.length - 1))];

  /* day/night + reduced motion */
  useEffect(() => {
    const t = setInterval(() => setHour(dhakaHour()), 60_000);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onMq);
    return () => { clearInterval(t); mq.removeEventListener?.("change", onMq); };
  }, []);

  /* weather — graceful fallback: no overlay, scene still works */
  useEffect(() => {
    let alive = true;
    fetch(`/api/weather?lat=${district.lat}&lng=${district.lng}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("weather"))))
      .then((j: Weather) => { if (alive && j && typeof j.labelBn === "string") setWeather(j); })
      .catch(() => { if (alive) setWeather(null); });
    return () => { alive = false; };
  }, [district.lat, district.lng]);

  /* ---------- audio graph ---------- */
  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AC = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      const gain = ctx.createGain();
      let head: AudioNode = gain;
      try {
        const panner = ctx.createPanner();
        panner.panningModel = "HRTF";
        panner.distanceModel = "inverse";
        gain.connect(panner);
        panner.connect(ctx.destination);
        pannerRef.current = panner;
        head = gain;
      } catch {
        gain.connect(ctx.destination);
      }
      filter.connect(head);
      ctxRef.current = ctx;
      filterRef.current = filter;
      gainRef.current = gain;
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  /* distance → volume + lowpass + panner position (spatial feel) */
  useEffect(() => {
    const d = distance / 100;
    const vol = 1 - d * 0.78;
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(vol, ctxRef.current.currentTime, 0.05);
    }
    if (filterRef.current && ctxRef.current) {
      filterRef.current.frequency.setTargetAtTime(16000 - d * 12500, ctxRef.current.currentTime, 0.05);
    }
    const p = pannerRef.current;
    if (p && ctxRef.current) {
      const z = -(1 + d * 14);
      if (p.positionZ) {
        p.positionX.setTargetAtTime(0, ctxRef.current.currentTime, 0.05);
        p.positionY.setTargetAtTime(0, ctxRef.current.currentTime, 0.05);
        p.positionZ.setTargetAtTime(z, ctxRef.current.currentTime, 0.05);
      } else {
        p.setPosition?.(0, 0, z);
      }
    }
    if (fallbackAudioRef.current) fallbackAudioRef.current.volume = vol;
  }, [distance]);

  const setMouth = useCallback((who: VoiceType | "both", amp: number) => {
    const v = Math.max(0.15, Math.min(1.9, 0.2 + amp * 1.9));
    if (who === "dada" || who === "both") {
      if (dadaMouth.current) dadaMouth.current.style.transform = `scaleY(${v})`;
    }
    if (who === "dadi" || who === "both") {
      if (dadiMouth.current) dadiMouth.current.style.transform = `scaleY(${v})`;
    }
  }, []);

  const stopAll = useCallback(() => {
    playTokenRef.current += 1;
    sourcesRef.current.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } });
    sourcesRef.current = [];
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    cancelAnimationFrame(rafRef.current);
    if (simTimerRef.current) { clearInterval(simTimerRef.current); simTimerRef.current = null; }
    setMouth("both", 0);
    setPlayingId(null);
    setChorus(false);
    setSpeaking(null);
  }, [setMouth]);

  useEffect(() => stopAll, [stopAll]); // cleanup on unmount

  /* simulated lip-sync for TTS / fallback playback */
  const startSimulatedLipSync = useCallback((who: VoiceType | "both") => {
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    let t = 0;
    simTimerRef.current = setInterval(() => {
      t += 1;
      const envelope = Math.abs(Math.sin(t * 0.55)) * (0.45 + Math.random() * 0.55);
      setMouth(who, t % 11 === 10 ? 0.05 : envelope);
    }, 95);
  }, [setMouth]);

  const speakDemo = useCallback((rec: Recording, onEnd: () => void) => {
    if (!("speechSynthesis" in window)) {
      setNotice("এই ব্রাউজারে ডেমো কণ্ঠ চালানো যাচ্ছে না। আসল রেকর্ডিং শুনুন, অথবা নিজে রেকর্ড করে পাঠান।");
      onEnd();
      return;
    }
    const who = rec.voiceType;
    const text = variant
      ? `আমাদের ${district.nameBn} এলাকায় বলে — ${variant.wordBn}। ${variant.wordBn}।`
      : `${district.nameBn}।`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "bn-BD";
    u.rate = 0.82;
    u.pitch = who === "dada" ? 0.75 : 1.15;
    u.volume = 1 - (distance / 100) * 0.7;
    const bnVoice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("bn"));
    if (bnVoice) u.voice = bnVoice;
    let ended = false;
    const finish = () => { if (!ended) { ended = true; onEnd(); } };
    u.onend = finish;
    u.onerror = finish;
    startSimulatedLipSync(who);
    window.speechSynthesis.speak(u);
    // Some Android browsers never fire onend — safety net.
    setTimeout(finish, 2500 + text.length * 260);
  }, [district.nameBn, variant, distance, startSimulatedLipSync]);

  /** Play one recording through analyser→filter→gain→panner; falls back gracefully. */
  const playRecording = useCallback(async (rec: Recording, token: number, onEnd: () => void) => {
    if (!rec.audioUrl) { speakDemo(rec, onEnd); return; }
    const ctx = ensureCtx();
    if (!ctx || !filterRef.current) {
      // No WebAudio: plain element playback + simulated lip-sync.
      const a = new Audio(rec.audioUrl);
      a.volume = 1 - (distance / 100) * 0.78;
      fallbackAudioRef.current = a;
      a.onended = onEnd;
      a.onerror = () => { setNotice("রেকর্ডিংটি চালানো গেল না। আবার চেষ্টা করুন।"); onEnd(); };
      startSimulatedLipSync(rec.voiceType);
      void a.play().catch(() => onEnd());
      return;
    }
    try {
      let buffer = bufferCache.current.get(rec.audioUrl);
      if (!buffer) {
        const res = await fetch(rec.audioUrl);
        if (!res.ok) throw new Error("fetch audio");
        buffer = await ctx.decodeAudioData(await res.arrayBuffer());
        bufferCache.current.set(rec.audioUrl, buffer);
      }
      if (token !== playTokenRef.current) return; // superseded — never overlap
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      analyser.connect(filterRef.current);
      sourcesRef.current.push(src);
      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (token !== playTokenRef.current) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
        setMouth(rec.voiceType, Math.min(1, Math.sqrt(sum / data.length) * 3.2));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      src.onended = () => { if (token === playTokenRef.current) onEnd(); };
      src.start();
    } catch {
      if (token !== playTokenRef.current) return;
      // CORS / decode failure → plain playback so the voice is still heard.
      const a = new Audio(rec.audioUrl);
      a.volume = 1 - (distance / 100) * 0.78;
      fallbackAudioRef.current = a;
      a.onended = onEnd;
      a.onerror = () => { setNotice("রেকর্ডিংটি চালানো গেল না। আবার চেষ্টা করুন।"); onEnd(); };
      startSimulatedLipSync(rec.voiceType);
      void a.play().catch(() => onEnd());
    }
  }, [ensureCtx, speakDemo, startSimulatedLipSync, setMouth, distance]);

  const playOne = useCallback((rec: Recording, idx: number) => {
    if (playingId === rec.id) { stopAll(); return; }
    stopAll();
    const token = playTokenRef.current;
    setCurrent(idx);
    setPlayingId(rec.id);
    setSpeaking(rec.voiceType);
    setNotice(rec.audioUrl ? "" : "ডেমো কণ্ঠ — এটি আসল রেকর্ডিং নয়, কম্পিউটারের তৈরি কণ্ঠ।");
    void playRecording(rec, token, () => { if (token === playTokenRef.current) stopAll(); });
  }, [playingId, stopAll, playRecording]);

  const step = useCallback((dir: 1 | -1) => {
    if (!recordings.length) return;
    const idx = (current + dir + recordings.length) % recordings.length;
    playOne(recordings[idx], idx);
  }, [recordings, current, playOne]);

  /** Chorus: every real recording starts together; demo voices speak in turn. */
  const playChorus = useCallback(async () => {
    if (chorus) { stopAll(); return; }
    if (!recordings.length) return;
    stopAll();
    const token = playTokenRef.current;
    setChorus(true);
    setSpeaking("both");
    setNotice("সবাই একসাথে — কোরাস চলছে।");
    const real = recordings.filter((r) => r.audioUrl);
    const demo = recordings.filter((r) => !r.audioUrl);
    let pending = real.length + (demo.length ? 1 : 0);
    const done = () => { pending -= 1; if (pending <= 0 && token === playTokenRef.current) stopAll(); };
    if (!real.length && !demo.length) { stopAll(); return; }
    if (real.length) startSimulatedLipSync("both"); // shared mouth motion for the group
    real.forEach((rec) => { void playRecording(rec, token, done); });
    if (demo.length) {
      // speechSynthesis queues utterances; speak each demo voice in turn.
      let i = 0;
      const next = () => {
        if (token !== playTokenRef.current) return;
        if (i >= demo.length) { done(); return; }
        speakDemo(demo[i++], next);
      };
      next();
    }
  }, [chorus, recordings, stopAll, playRecording, speakDemo, startSimulatedLipSync]);

  /* ---------- scene styling by era / time ---------- */
  const sky = useMemo(() => {
    if (night) return ["#0b1626", "#1b2f47", "#2c4258"];
    if (dusk) return ["#f7b267", "#f4845f", "#7a5c7e"];
    return ["#aee3f5", "#d8f3e3", "#fdf6d8"];
  }, [night, dusk]);
  const eraFilter =
    era === 0 ? "sepia(0.75) contrast(1.02) brightness(0.96)" :
    era === 1 ? "sepia(0.42) saturate(0.82)" :
    era === 3 ? "saturate(1.12) hue-rotate(-6deg) brightness(1.03)" : "none";
  const fireflyCount = quality === "high" ? 26 : quality === "lite" ? 8 : 0;
  const rainCount = quality === "high" ? 70 : quality === "lite" ? 26 : 0;
  const showFireflies = (night || dusk) && !isStatic;

  return (
    <section aria-label={`${district.nameBn} জেলার উঠান`} className="w-full max-w-4xl mx-auto">
      <style>{`
        @keyframes hs-blink { 0%,92%,100%{transform:scaleY(1)} 95%{transform:scaleY(.08)} }
        @keyframes hs-breathe { from{transform:translateY(0)} to{transform:translateY(-3px)} }
        @keyframes hs-gesture { from{transform:rotate(0deg)} to{transform:rotate(-13deg)} }
        @keyframes hs-flicker { 0%,100%{opacity:.95;transform:scale(1)} 42%{opacity:.7;transform:scale(.94)} 58%{opacity:1;transform:scale(1.05)} 74%{opacity:.8} }
        @keyframes hs-swing { from{transform:rotate(-2.4deg)} to{transform:rotate(2.4deg)} }
        @keyframes hs-firefly { 0%{transform:translate(0,0);opacity:0} 18%{opacity:1} 50%{transform:translate(16px,-20px);opacity:.35} 82%{opacity:1} 100%{transform:translate(-12px,-38px);opacity:0} }
        @keyframes hs-rain { from{transform:translateY(-30px)} to{transform:translateY(540px)} }
        @keyframes hs-fog { from{transform:translateX(-60px)} to{transform:translateX(60px)} }
        @keyframes hs-cloud { from{transform:translateX(-40px)} to{transform:translateX(46px)} }
        @keyframes hs-sway { from{transform:rotate(-1.6deg)} to{transform:rotate(1.8deg)} }
        @keyframes hs-shimmer { 0%,100%{opacity:.25} 50%{opacity:.65} }
        .hs-eyes{animation:hs-blink 4.6s infinite;transform-box:fill-box}
        .hs-breathe{animation:hs-breathe 3.2s ease-in-out infinite alternate}
        .hs-speaking .hs-arm{animation:hs-gesture .85s ease-in-out infinite alternate;transform-box:fill-box}
        .hs-flame{animation:hs-flicker 1.15s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
        .hs-lantern{animation:hs-swing 3.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:top center}
        .hs-sway{animation:hs-sway 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:bottom center}
        .hs-shimmer{animation:hs-shimmer 2.8s ease-in-out infinite}
        .hs-static *, .hs-static{animation:none !important}
        .hs-karaoke{background:linear-gradient(90deg,#f4c46a,#f4c46a) no-repeat,linear-gradient(90deg,#fff,#fff) no-repeat;
          background-size:0% 100%,100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
          animation:hs-karaoke 2.6s linear forwards}
        @keyframes hs-karaoke{to{background-size:100% 100%,100% 100%}}
      `}</style>

      {/* শিরোনাম + আবহাওয়া + মান */}
      <div className="flex flex-wrap items-center gap-2 mb-2 px-1">
        <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
          {district.nameBn} জেলার উঠান
        </h2>
        <span className="text-sm text-emerald-900/70">{night ? "🌙 রাত" : dusk ? "🌇 সন্ধ্যা" : "☀️ দিন"} · ঢাকার সময় অনুযায়ী</span>
        {weather && (
          <span className="text-sm bg-sky-100 text-sky-900 rounded-full px-3 py-1">
            {weather.kind === "rain" ? "🌧️" : weather.kind === "fog" ? "🌫️" : weather.kind === "cloud" ? "☁️" : "🌤️"}{" "}
            {weather.labelBn}{typeof weather.tempC === "number" ? ` · ${bnNum(Math.round(weather.tempC))}°C` : ""}
          </span>
        )}
        <div className="ml-auto flex rounded-full border border-emerald-900/20 overflow-hidden text-sm" role="group" aria-label="ছবির মান">
          {([["high", "High"], ["lite", "Lite"], ["2.5d", "2.5D"]] as [Quality, string][]).map(([q, label]) => (
            <button key={q} type="button" onClick={() => setQuality(q)} aria-pressed={quality === q}
              className={`px-3 py-2 min-h-[40px] ${quality === q ? "bg-emerald-800 text-white" : "bg-white text-emerald-900"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {reducedMotion && (
        <p className="text-sm text-emerald-900/70 px-1 mb-1">আপনার ডিভাইসে নড়াচড়া কমানোর সেটিং চালু আছে — তাই দৃশ্যটি স্থির রাখা হয়েছে।</p>
      )}

      {/* দৃশ্য */}
      <div className={`relative rounded-3xl overflow-hidden shadow-lg ring-1 ring-emerald-950/10 ${isStatic ? "hs-static" : ""}`}
        style={{ filter: eraFilter }}>
        <svg viewBox="0 0 800 500" className="w-full h-auto block" role="img"
          aria-label={`${district.nameBn} জেলার গ্রামের উঠানে দাদা ও দাদি বসে আছেন`}>
          <defs>
            <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sky[0]} /><stop offset="62%" stopColor={sky[1]} /><stop offset="100%" stopColor={sky[2]} />
            </linearGradient>
            <radialGradient id="hs-lampglow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd97a" stopOpacity="0.85" /><stop offset="100%" stopColor="#ffd97a" stopOpacity="0" />
            </radialGradient>
            <pattern id="hs-lungi" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#3d8b74" />
              <path d="M0 0H16M0 8H16M0 0V16M8 0V16" stroke="#f3ead2" strokeWidth="2" opacity="0.65" />
              <path d="M0 4H16M4 0V16" stroke="#b91c4c" strokeWidth="1.4" opacity="0.7" />
            </pattern>
            <pattern id="hs-gamchha" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#fdf6ec" />
              <path d="M0 0H12M0 6H12M0 0V12M6 0V12" stroke="#d64541" strokeWidth="2.4" />
            </pattern>
            <pattern id="hs-tin" width="18" height="10" patternUnits="userSpaceOnUse">
              <rect width="18" height="10" fill="#9db4b8" /><path d="M0 0V10M9 0V10" stroke="#7d979d" strokeWidth="3" />
            </pattern>
            <pattern id="hs-thatch" width="10" height="14" patternUnits="userSpaceOnUse">
              <rect width="10" height="14" fill="#b98d4f" /><path d="M2 0V14M6 0V14M9 0V14" stroke="#8f6a35" strokeWidth="2" />
            </pattern>
          </defs>

          <rect width="800" height="500" fill="url(#hs-sky)" />
          {night && STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.8" />)}
          {night
            ? <g><circle cx="712" cy="66" r="26" fill="#f7f3d9" /><circle cx="700" cy="58" r="22" fill={sky[0]} opacity="0.55" /></g>
            : <g><circle cx="706" cy="70" r="30" fill="#ffd94d" /><circle cx="706" cy="70" r="44" fill="#ffd94d" opacity="0.25" /></g>}
          {(weather?.kind === "cloud" || weather?.kind === "rain") && (
            <g fill={night ? "#33414f" : "#ffffff"} opacity="0.92" style={{ animation: isStatic ? undefined : "hs-cloud 16s ease-in-out infinite alternate" }}>
              <ellipse cx="170" cy="74" rx="86" ry="28" /><ellipse cx="238" cy="58" rx="60" ry="24" />
              <ellipse cx="540" cy="52" rx="96" ry="26" /><ellipse cx="616" cy="70" rx="62" ry="22" />
            </g>
          )}

          <TerrainBackdrop terrain={district.terrain} night={night} era={era} />

          {/* মাটির উঠান */}
          <path d="M0 336 Q 400 306 800 336 V500 H0Z" fill={night ? "#3d3226" : "#c8a06b"} />
          <ellipse cx="400" cy="448" rx="330" ry="52" fill={night ? "#4a3b2a" : "#dcb87e"} />
          {/* আলপনা */}
          <g fill="none" stroke={night ? "#e8dcc0" : "#fffaf0"} strokeWidth="3" opacity="0.9">
            <circle cx="400" cy="452" r="34" /><circle cx="400" cy="452" r="22" strokeDasharray="5 6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} cx={400 + 46 * Math.cos((a * Math.PI) / 180)} cy={452 + 15 * Math.sin((a * Math.PI) / 180)}
                rx="11" ry="5" transform={`rotate(${a} ${400 + 46 * Math.cos((a * Math.PI) / 180)} ${452 + 15 * Math.sin((a * Math.PI) / 180)})`} />
            ))}
          </g>

          {/* বাঁশের বেড়া */}
          <g stroke={night ? "#5a4a33" : "#a8845a"} strokeWidth="5" strokeLinecap="round">
            <path d="M6 372 H250 M556 372 H794" strokeWidth="4" />
            <path d="M6 398 H250 M556 398 H794" strokeWidth="4" />
            {[16, 56, 96, 136, 176, 216, 566, 606, 646, 686, 726, 766].map((x) => (
              <path key={x} d={`M${x} 356 V412`} />
            ))}
          </g>

          {/* খড়ের গাদা */}
          <g>
            <path d="M52 448 q6 -84 52 -92 q46 8 52 92z" fill={night ? "#8a6f3c" : "#e3b95c"} />
            {[70, 92, 114, 134].map((x) => <path key={x} d={`M${x} 448 q-4 -52 ${104 - x > 0 ? 8 : -8} -80`} stroke={night ? "#6e5730" : "#c99b3f"} strokeWidth="3" fill="none" />)}
            <rect x="98" y="344" width="12" height="26" rx="4" fill="#7a5230" />
          </g>

          {/* কলা গাছ */}
          {[196, 624].map((x, gi) => (
            <g key={x} className="hs-sway" style={{ animationDelay: `${gi * 1.3}s` }}>
              <path d={`M${x} 452 q-4 -70 2 -118`} stroke="#4e7a3d" strokeWidth="13" fill="none" strokeLinecap="round" />
              {[-64, -34, -8, 22, 52].map((a) => (
                <path key={a} d={`M${x + 2} 336 q${a} -34 ${a * 1.8} -6 q${-a * 0.9} 6 ${-a * 1.8 + a} 12z`}
                  fill={night ? "#2c4f33" : "#57a04b"} opacity="0.95" />
              ))}
              <g fill="#f2d24b">{[0, 1, 2].map((r) => [0, 1].map((c) => (
                <ellipse key={`${r}-${c}`} cx={x + 14 + c * 10} cy={356 + r * 13} rx="5" ry="8" transform={`rotate(18 ${x + 14 + c * 10} ${356 + r * 13})`} />
              )))}</g>
            </g>
          ))}

          {/* মাটির ঘর, বারান্দা, চাল */}
          <g>
            <rect x="118" y="252" width="252" height="150" rx="6" fill={night ? "#6e5138" : "#b07a4e"} />
            <path d="M118 300 h252 M118 348 h252" stroke={night ? "#5d4430" : "#96683f"} strokeWidth="4" opacity="0.6" />
            {/* দরজা-জানালা */}
            <path d="M150 402 v-88 a22 22 0 0 1 44 0 v88z" fill={night ? "#3a2a1c" : "#5d3d24"} />
            <rect x="292" y="292" width="52" height="58" rx="4" fill={night ? "#ffd97a" : "#7a5a3a"} opacity={night ? 0.92 : 1} />
            <path d="M292 321 h52 M318 292 v58" stroke="#5d4630" strokeWidth="4" />
            {/* বারান্দার খুঁটি */}
            {[132, 244, 356].map((x) => <rect key={x} x={x} y="300" width="10" height="104" rx="4" fill="#6b4a2b" />)}
            <rect x="112" y="396" width="268" height="12" rx="5" fill={night ? "#5d4430" : "#96683f"} />
            {/* চাল: ১৯৫২ খড়ের, পরে টিনের */}
            <path d="M92 262 L244 178 L396 262 L372 278 L244 204 L116 278Z"
              fill={era === 0 ? "url(#hs-thatch)" : "url(#hs-tin)"} stroke={era === 0 ? "#8f6a35" : "#7d979d"} strokeWidth="2" />
            <path d="M116 278 L244 204 L372 278 L356 292 L244 222 L132 292Z" fill={night ? "#00000033" : "#00000018"} />
            {/* ২১০০: সোলার প্যানেল */}
            {era === 3 && (
              <g transform="translate(268 196) rotate(24)">
                <rect width="96" height="52" rx="4" fill="#173a5e" stroke="#8fd8ff" strokeWidth="2" />
                {[24, 48, 72].map((x) => <path key={x} d={`M${x} 0 V52`} stroke="#8fd8ff" strokeWidth="1.6" />)}
                <path d="M0 26 H96" stroke="#8fd8ff" strokeWidth="1.6" />
              </g>
            )}
            {era === 3 && <g>{[150, 200, 250, 300, 345].map((x, i) => (
              <circle key={x} cx={x} cy={292 + (i % 2) * 8} r="4" fill={["#ffd97a", "#ff9db0", "#9be7c4"][i % 3]} className="hs-shimmer" style={{ animationDelay: `${i * 0.4}s` }} />
            ))}</g>}
          </g>

          {/* বটগাছ */}
          <g>
            <path d="M668 448 q-6 -90 10 -140 l18 0 q14 54 8 140z" fill="#5d4630" />
            {[640, 664, 700, 726].map((x) => <path key={x} d={`M${x} 330 q-2 44 4 74`} stroke="#6e5638" strokeWidth="4" fill="none" />)}
            <g className="hs-sway">
              <ellipse cx="686" cy="262" rx="96" ry="62" fill={night ? "#22402e" : "#4c8a4a"} />
              <ellipse cx="628" cy="288" rx="58" ry="42" fill={night ? "#2a4d37" : "#5da055"} />
              <ellipse cx="748" cy="286" rx="56" ry="40" fill={night ? "#1e3a29" : "#437d42"} />
            </g>
            {/* মাচা / দোলনা */}
            <path d="M636 330 v54 M668 330 v54" stroke="#8a6a45" strokeWidth="3" />
            <rect x="628" y="384" width="48" height="8" rx="3" fill="#7a5230" />
          </g>

          {/* পুকুর */}
          <g>
            <ellipse cx="676" cy="468" rx="112" ry="26" fill={night ? "#1d3f52" : "#79c7dc"} />
            <ellipse cx="640" cy="462" rx="52" ry="9" fill="#ffffff" opacity="0.35" className="hs-shimmer" />
            {[612, 700, 742].map((x) => (
              <g key={x}><circle cx={x} cy="470" r="11" fill={night ? "#2c5a3e" : "#4e9a5c"} />
                <circle cx={x} cy="464" r="4.6" fill="#f2a7c3" /></g>
            ))}
          </g>

          {/* হারিকেন / লণ্ঠন */}
          <g className="hs-lantern">
            <path d="M244 292 v16" stroke="#4a4033" strokeWidth="3" />
            {(night || dusk || era === 0) && <circle cx="244" cy="330" r="58" fill="url(#hs-lampglow)" />}
            <path d="M232 308 h24 l4 34 h-32z" fill="#3f4a4a" />
            <ellipse cx="244" cy="326" rx="8" ry="12" fill="#ffd97a" className="hs-flame" />
            <rect x="230" y="342" width="28" height="7" rx="3" fill="#2f3838" />
          </g>

          {/* দাদা-দাদি */}
          <ellipse cx="318" cy="460" rx="62" ry="12" fill="#000" opacity="0.18" />
          <ellipse cx="478" cy="460" rx="62" ry="12" fill="#000" opacity="0.18" />
          <Dada speaking={speaking === "dada" || speaking === "both"} mouthRef={dadaMouth} />
          <Dadi speaking={speaking === "dadi" || speaking === "both"} mouthRef={dadiMouth} />
          <text x="318" y="486" textAnchor="middle" fontSize="17" fontWeight="700" fill={night ? "#f3ead2" : "#4a3220"}>দাদা</text>
          <text x="478" y="486" textAnchor="middle" fontSize="17" fontWeight="700" fill={night ? "#f3ead2" : "#4a3220"}>দাদি</text>

          {/* জোনাকি */}
          {showFireflies && FIREFLIES.slice(0, fireflyCount).map((f, i) => (
            <circle key={i} cx={f.x} cy={f.y} r={f.s} fill="#ffe98a"
              style={{ animation: `hs-firefly ${5 + (i % 4)}s ease-in-out ${f.d}s infinite`, filter: quality === "high" ? "drop-shadow(0 0 5px #ffe98a)" : undefined }} />
          ))}

          {/* আবহাওয়ার স্তর */}
          {weather?.kind === "rain" && !isStatic && (
            <g stroke="#cfe9f7" strokeWidth="2.4" strokeLinecap="round">
              {RAIN.slice(0, rainCount).map((r, i) => (
                <line key={i} x1={r.x} y1="-24" x2={r.x - 7} y2="2" opacity={r.o}
                  style={{ animation: `hs-rain 0.85s linear ${r.d}s infinite` }} />
              ))}
            </g>
          )}
          {weather?.kind === "fog" && (
            <g fill="#ffffff" opacity={quality === "high" ? 0.5 : 0.38}
              style={{ animation: isStatic ? undefined : "hs-fog 18s ease-in-out infinite alternate", filter: quality === "high" ? "blur(14px)" : undefined }}>
              <ellipse cx="220" cy="330" rx="300" ry="46" /><ellipse cx="600" cy="392" rx="330" ry="52" />
              <ellipse cx="380" cy="258" rx="280" ry="36" />
            </g>
          )}
          {night && <rect width="800" height="500" fill="#0a1830" opacity="0.16" pointerEvents="none" />}
        </svg>

        {/* সাবটাইটেল */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center pb-3 pointer-events-none px-3">
          <p className="bg-black/55 text-white rounded-2xl px-5 py-2 text-center backdrop-blur-sm">
            <span className={`text-2xl sm:text-3xl font-bold ${playingId ? "hs-karaoke" : ""}`}>“{word}”</span>
            {variant?.roman && <span className="block text-sm opacity-85">{variant.roman} · {district.nameBn}</span>}
          </p>
        </div>
      </div>

      {/* কণ্ঠের তালিকা ও নিয়ন্ত্রণ */}
      <div className="mt-4 space-y-3">
        {recordings.length === 0 ? (
          <p className="text-center text-emerald-950 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4">
            এই শব্দের এখনো কোনো আসল কণ্ঠ জমা পড়েনি। দাদা-দাদির মুখে শুনতে নিজে রেকর্ড করে পাঠান — আপনার কণ্ঠই হবে প্রথম।
          </p>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              <button type="button" onClick={() => step(-1)} aria-label="আগের কণ্ঠ"
                className="min-h-[56px] min-w-[56px] rounded-full bg-white ring-1 ring-emerald-900/20 text-2xl text-emerald-900 active:scale-95">⏮</button>
              <button type="button" onClick={() => active && playOne(active, current)}
                className="min-h-[64px] px-7 rounded-full bg-emerald-800 text-white text-lg font-bold shadow active:scale-95">
                {playingId ? "⏸ থামান" : `▶ শুনুন — ${active?.voiceType === "dadi" ? "দাদির" : "দাদার"} কণ্ঠ`}
              </button>
              <button type="button" onClick={() => step(1)} aria-label="পরের কণ্ঠ"
                className="min-h-[56px] min-w-[56px] rounded-full bg-white ring-1 ring-emerald-900/20 text-2xl text-emerald-900 active:scale-95">⏭</button>
              <button type="button" onClick={() => void playChorus()} aria-pressed={chorus}
                className={`min-h-[56px] px-5 rounded-full text-base font-bold active:scale-95 ${chorus ? "bg-rose-700 text-white" : "bg-amber-400 text-amber-950"}`}>
                {chorus ? "⏸ কোরাস থামান" : "🎶 সবাই একসাথে"}
              </button>
            </div>

            <p className="text-center text-sm font-semibold text-emerald-900/75" aria-live="polite">
              কণ্ঠের সারি · {bnNum(Math.min(current+1,recordings.length))} / {bnNum(recordings.length)}
              {chorus ? " · 🎶 কোরাস চলছে" : playingId ? " · ▶ বাজছে" : ""}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {recordings.map((rec, i) => {
                const isPlaying = playingId === rec.id;
                const isDemo = !rec.audioUrl || rec.isDemo;
                return (
                  <li key={rec.id}>
                    <button type="button" onClick={() => playOne(rec, i)} aria-pressed={isPlaying}
                      className={`w-full min-h-[60px] text-left rounded-2xl px-4 py-3 flex items-center gap-3 ring-1 transition active:scale-[0.99] ${
                        isPlaying ? "bg-emerald-800 text-white ring-emerald-800" : i === current ? "bg-emerald-50 ring-emerald-700/40" : "bg-white ring-emerald-900/15"}`}>
                      <span className="text-2xl" aria-hidden>{isPlaying ? "⏸" : "▶"}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-bold truncate">
                          {rec.voiceType === "dadi" ? "👵 দাদির কণ্ঠ" : "👴 দাদার কণ্ঠ"} · {rec.speakerName}
                        </span>
                        <span className={`block text-sm ${isPlaying ? "text-emerald-100" : "text-emerald-900/65"}`}>
                          {rec.occupation ? `${rec.occupation} · ` : ""}❤️ {bnNum(rec.votes)}
                        </span>
                      </span>
                      {isDemo && (
                        <span className="shrink-0 text-xs font-bold bg-amber-300 text-amber-950 rounded-full px-2.5 py-1">
                          ডেমো কণ্ঠ
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {notice && <p role="status" className="text-center text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">{notice}</p>}

        {/* দূরত্ব + যুগ */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block bg-white rounded-2xl ring-1 ring-emerald-900/10 px-4 py-3">
            <span className="flex justify-between font-bold text-emerald-950">
              <span>🔊 কাছে</span><span className="text-emerald-800">উঠান থেকে দূরত্ব</span><span>দূরে 🔈</span>
            </span>
            <input type="range" min={0} max={100} value={distance} aria-label="উঠান থেকে দূরত্ব"
              onChange={(e) => setDistance(Number(e.target.value))}
              className="w-full h-11 accent-emerald-800 cursor-pointer" />
            <span className="block text-sm text-emerald-900/65 -mt-1">
              {distance < 34 ? "একদম পাশে বসে শুনছেন" : distance < 70 ? "উঠানের কিনারা থেকে শুনছেন" : "পুকুরপাড় থেকে ভেসে আসছে কণ্ঠ"}
            </span>
          </label>

          <label className="block bg-white rounded-2xl ring-1 ring-emerald-900/10 px-4 py-3">
            <span className="flex justify-between font-bold text-emerald-950">
              <span>🕰️ যুগ বদলান</span><span className="text-emerald-800">{ERA_LABELS[era]}</span>
            </span>
            <input type="range" min={0} max={3} step={1} value={era} aria-label="যুগ"
              onChange={(e) => setEra(Number(e.target.value) as Era)}
              className="w-full h-11 accent-amber-600 cursor-pointer" />
            <span className="flex justify-between text-sm text-emerald-900/70 -mt-1">
              {ERA_LABELS.map((l, i) => (
                <button key={l} type="button" onClick={() => setEra(i as Era)}
                  className={`px-2 py-1 rounded-lg ${era === i ? "bg-amber-200 font-bold text-amber-950" : ""}`}>{l}</button>
              ))}
            </span>
            <span className="block text-sm text-emerald-900/65">
              {era === 0 ? "খড়ের চাল, হারিকেনের আলো, সেপিয়া স্মৃতি" :
               era === 1 ? "মুক্তিযুদ্ধের বছর — টিনের চাল উঠেছে" :
               era === 2 ? "আজকের উঠান" : "চালে সোলার প্যানেল, রঙিন বাতি"}
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}
