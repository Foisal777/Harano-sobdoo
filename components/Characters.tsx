"use client";

/** দাদা-দাদি — shaded SVG characters. Mouth/jaw follow the CSS variable --open (0..1). */
import { useId, type RefObject } from "react";
import type { VoiceType } from "../lib/types";

const jaw = (px: number) => ({ transform: `translateY(calc(var(--open, 0) * ${px}px))` });
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

function Defs({ p }: { p: string }) {
  const grad = (id: string, a: string, b: string, c: string) => (
    <radialGradient id={p + id} cx="42%" cy="32%" r="75%">
      <stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={c} />
    </radialGradient>
  );
  return (
    <defs>
      {grad("skin", "#dcaa80", "#bb8159", "#87563a")}
      {grad("white", "#ffffff", "#e9e4d8", "#bdb6a6")}
      {grad("panjabi", "#fbf5e4", "#e7dcbc", "#b5a67f")}
      {grad("saree", "#1b988b", "#0f766e", "#084a45")}
      {grad("lungi", "#57a38c", "#357a66", "#1f4d40")}
      <style>{`
        @keyframes ch-lid{0%,91%,100%{transform:scaleY(0)}94%{transform:scaleY(1)}}
        @keyframes ch-nod{0%,100%{transform:rotate(0)}30%{transform:rotate(2.5deg)}70%{transform:rotate(-2deg)}}
        .ch-lid{transform:scaleY(0);transform-box:fill-box;transform-origin:top;animation:ch-lid 4.8s infinite}
        .hs-speaking .ch-head{animation:ch-nod 2.6s ease-in-out infinite}
      `}</style>
    </defs>
  );
}

function Head({ who, p }: { who: VoiceType; p: string }) {
  const man = who === "dada";
  const skin = `url(#${p}skin)`;
  const eye = "M-5 0 Q0 -3.8 5 0 Q0 3 -5 0Z";
  return (
    <g>
      {!man && <path d="M-37 42 C-42 -22 -24 -45 0 -45 C24 -45 42 -22 37 42Z" fill={`url(#${p}saree)`} />}
      <path d="M-11 20 L-12 40 Q0 46 12 40 L11 20Z" fill="#96613f" />
      {[-26, 26].map((x) => (
        <g key={x}><ellipse cx={x} cy="3" rx="5" ry="8" fill={skin} />
          <path d={`M${x} -1 q${x / 9} 4 0 8`} stroke="#7d4e33" fill="none" /></g>
      ))}
      <path d="M0 -30 C17 -30 26 -17 26 -2 C26 12 21 22 13 28 Q0 36 -13 28 C-21 22 -26 12 -26 -2 C-26 -17 -17 -30 0 -30Z" fill={skin} />
      {/* বলিরেখা */}
      <g stroke="#7d4e33" strokeWidth=".8" fill="none" opacity=".55" strokeLinecap="round">
        <path d="M-13 -17 q13 -3 26 0 M-10 -13 q10 -2 20 0 M-17 -1 l-5 -2 M-17 1 l-5 2 M17 -1 l5 -2 M17 1 l5 2" />
        <path d="M-14 1 q4 3 9 1 M5 2 q5 2 9 -1 M-6 9 q-6 4 -7 11 M6 9 q6 4 7 11" />
      </g>
      {[-10, 10].map((x) => (
        <g key={x} transform={`translate(${x} -4)`}>
          <path d={eye} fill="#eee3d6" />
          <circle r="2.3" fill="#4a2c17" /><circle r="1.1" fill="#140b05" /><circle cx=".8" cy="-.8" r=".6" fill="#fff" />
          <path className="ch-lid" d={eye} fill="#b17751" />
          <path d="M-5.5 0 Q0 -4.6 5.5 0" stroke="#5a3522" strokeWidth="1.2" fill="none" />
          <path d="M-7 -6 Q0 -10 7 -6.5" stroke={man ? "#e6e1d6" : "#8d857a"} strokeWidth={man ? 2.6 : 1.4} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d="M-1 -4 Q-2 4 -5 8 Q-2 11 0 10 Q3 11 5 8 Q2 5 2 -4" fill="#a86d47" opacity=".65" />
      <path d="M-4 9 q1 1 2 0 M2 9 q1 1 2 0" stroke="#5a3522" fill="none" />
      <path d="M0 -2 L0 6" stroke="#e6b993" strokeWidth="1.6" opacity=".7" strokeLinecap="round" />

      {man && (
        <g style={jaw(2.5)}>
          <path d="M-26 2 C-25 16 -18 15 -12 12 Q0 8 12 12 C18 15 25 16 26 2 C30 27 18 49 0 55 C-18 49 -30 27 -26 2Z" fill={`url(#${p}white)`} />
          {Array.from({ length: 36 }, (_, i) => {
            const x = -20 + ((i * 7) % 41), y = 23 + ((i * 11) % 22) - Math.abs(x) / 4;
            return <path key={i} d={`M${x} ${y} q${x / 9} 4 ${x / 14} 9`} stroke={i % 3 ? "#fff" : "#aaa394"} strokeWidth=".8" fill="none" />;
          })}
        </g>
      )}

      {/* মুখ — লিপ-সিঙ্ক */}
      <g transform="translate(0 17)">
        <g style={{ transform: "scaleY(var(--open, 0))" }}>
          <ellipse cy="2" rx="6.5" ry="6" fill="#3d1512" />
          <rect x="-4" y="-3" width="8" height="2.6" rx="1" fill="#e8dfc8" />
        </g>
        <path d="M-8 0 Q-3 -3 0 -1.5 Q3 -3 8 0 Q0 1.5 -8 0Z" fill={man ? "#8c4b41" : "#a14a44"} />
        <path d="M-7.5 .5 Q0 2 7.5 .5 Q0 6 -7.5 .5Z" fill={man ? "#a15d50" : "#b95a52"} style={jaw(5)} />
      </g>

      {man ? (
        <g>
          <path d="M0 11 C-5 9 -13 12 -15 20 C-9 16 -4 15 0 14.5 C4 15 9 16 15 20 C13 12 5 9 0 11Z" fill={`url(#${p}white)`} />
          <path d="M-27 -11 C-28 -42 28 -42 27 -11 Q0 -22 -27 -11Z" fill={`url(#${p}white)`} />
          <path d="M-25 -16 Q0 -27 25 -16" stroke="#bdb6a6" strokeWidth="2" strokeDasharray="1.5 3" fill="none" />
        </g>
      ) : (
        <g>
          <path d="M-27 4 C-31 -32 -8 -36 0 -29 C8 -36 31 -32 27 4 C23 -15 11 -22 0 -24 C-11 -22 -23 -15 -27 4Z" fill="#76706a" />
          <path d="M0 -28 q-16 2 -23 22 M0 -26 q-12 3 -19 17 M0 -28 q16 2 23 22 M0 -26 q12 3 19 17" stroke="#d6d1c8" strokeWidth=".7" fill="none" />
          <path d="M-31 8 C-36 -36 -14 -41 0 -41 C14 -41 36 -36 31 8 L37 42 L28 34 C32 -22 16 -33 0 -33 C-16 -33 -32 -22 -28 34 L-37 42Z" fill={`url(#${p}saree)`} />
          <path d="M-28 34 C-32 -22 -16 -33 0 -33 C16 -33 32 -22 28 34" stroke="#d9a441" strokeWidth="2.4" fill="none" />
          <circle cy="-15" r="1.8" fill="#a51d3d" />
          {[-26, 26, 4.5].map((x, i) => <circle key={x} cx={x} cy={i < 2 ? 10 : 7} r={i < 2 ? 2.4 : 1.1} fill="#f6c453" />)}
        </g>
      )}
      <g fill="#cfe8ff" fillOpacity=".12" stroke={man ? "#3f382e" : "#7a5a35"} strokeWidth="1.2">
        <rect x="-18" y="-10" width="15" height="12" rx="5.5" /><rect x="3" y="-10" width="15" height="12" rx="5.5" />
        <path d="M-3 -6 q3 -2 6 0 M-18 -6 L-26 -2 M18 -6 L26 -2" fill="none" />
      </g>
    </g>
  );
}

function Hand({ x, y, p }: { x: number; y: number; p: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="7" ry="8" fill={`url(#${p}skin)`} />
      {[-4.5, -1.5, 1.5, 4.5].map((f) => <path key={f} d={`M${f} 3 q1 7 -.5 10`} stroke="#b17751" strokeWidth="2.8" strokeLinecap="round" />)}
      <path d="M-6 -2 q-5 4 -3 9" stroke="#bb8159" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Figure({ who, speaking, mouthRef }: { who: VoiceType; speaking: boolean; mouthRef: RefObject<SVGGElement | null> }) {
  const p = useUid();
  const man = who === "dada";
  const top = `url(#${p}${man ? "panjabi" : "saree"})`;
  const bottom = `url(#${p}${man ? "lungi" : "saree"})`;
  const fold = man ? "#a8996f" : "#063b37";
  const arm = (d: string) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={fold} strokeWidth="17" /><path d={d} stroke={man ? "#e9dfc2" : "#107a71"} strokeWidth="14.5" />
    </g>
  );
  return (
    <g className={speaking ? "hs-speaking" : undefined} transform={`translate(${man ? 318 : 478} 302)`}>
      <Defs p={p} />
      {/* মোড়া */}
      <path d="M-40 90 Q-25 122 -42 157 H42 Q25 122 40 90Z" fill="#a8763f" />
      <path d="M-38 94 L30 155 M38 94 L-30 155 M-14 94 L40 140 M14 94 L-40 140" stroke="#6e4a24" strokeWidth="2.5" />
      {/* পা */}
      {[-20, 20].map((x) => (
        <g key={x}><ellipse cx={x} cy="157" rx="15" ry="4.5" fill="#4a3423" />
          <path d={`M${x - 6} 136 h12 l3 16 q-9 8 -18 0z`} fill={`url(#${p}skin)`} />
          <path d={`M${x - 8} 151 q8 -6 16 0`} stroke="#2e2016" strokeWidth="2.5" fill="none" /></g>
      ))}
      <path d="M-28 68 C-46 80 -48 100 -39 106 L-35 146 Q-20 151 -8 146 L-3 110 L3 110 L8 146 Q20 151 35 146 L39 106 C48 100 46 80 28 68Z" fill={bottom} />
      <path d="M-30 90 q12 12 26 8 M30 90 q-12 12 -26 8 M-26 112 l3 30 M25 112 l-3 30" stroke="#000" strokeOpacity=".22" strokeWidth="2" fill="none" />
      {!man && <path d="M-35 143 Q-20 149 -8 143 M8 143 Q20 149 35 143" stroke="#d9a441" strokeWidth="4" fill="none" />}
      <g className="hs-breathe" style={{ animationDelay: man ? "0s" : "0.7s" }}>
        <path d="M-13 3 C-29 7 -36 17 -33 34 L-29 80 Q0 90 29 80 L33 34 C36 17 29 7 13 3 Q0 13 -13 3Z" fill={top} />
        <path d="M-19 30 q-4 22 2 44 M19 30 q4 22 -3 44" stroke={fold} strokeWidth="1.5" fill="none" opacity=".7" />
        {man ? (
          <g>
            <path d="M0 9 V54" stroke="#b5a67f" strokeWidth="5" />
            {[16, 28, 40, 50].map((y) => <circle key={y} cy={y} r="1.7" fill="#6e5f3a" />)}
            <path d="M-27 9 L-14 5 L-9 70 L-25 74Z" fill="#b5332f" />
            <path d="M-24 10 L-21 73 M-17 7 L-13 71 M-26 28 l15 -3 M-25 50 l15 -3" stroke="#f6ecd9" strokeWidth="1.3" />
          </g>
        ) : (
          <g>
            <path d="M16 6 L31 18 L-12 82 L-29 78Z" fill="#14919b" />
            <path d="M16 6 L-29 78" stroke="#d9a441" strokeWidth="3" />
          </g>
        )}
        {man && <path d="M-43 66 L-50 156" stroke="#6b4426" strokeWidth="5" strokeLinecap="round" />}
        {arm("M-27 16 Q-42 38 -41 62")}
        <Hand x={-43} y={70} p={p} />
        <g className="hs-arm" style={{ transformOrigin: "0% 5%" }}>
          {arm("M27 16 Q44 40 32 58 L20 74")}
          <Hand x={17} y={78} p={p} />
          {!man && <path d="M20 68 l11 8 M23 65 l11 8" stroke="#f6c453" strokeWidth="2" />}
        </g>
        <g transform="translate(0 -31)">
          <g ref={mouthRef} className="ch-head"><Head who={who} p={p} /></g>
        </g>
      </g>
    </g>
  );
}

type Props = { speaking: boolean; mouthRef: RefObject<SVGGElement | null> };
export const Dada = (props: Props) => <Figure who="dada" {...props} />;
export const Dadi = (props: Props) => <Figure who="dadi" {...props} />;

export function Portrait({ type, className }: { type: VoiceType; className?: string }) {
  const p = useUid();
  return (
    <svg viewBox="-42 -48 84 96" preserveAspectRatio="xMidYMid slice" className={className}
      style={{ borderRadius: "50%", background: "#e8cf9f" }} role="img" aria-label={type === "dada" ? "দাদা" : "দাদি"}>
      <Defs p={p} />
      <path d="M-40 52 Q-36 30 -12 29 Q0 40 12 29 Q36 30 40 52Z" fill={`url(#${p}${type === "dada" ? "panjabi" : "saree"})`} />
      <g transform="translate(0 -6)"><Head who={type} p={p} /></g>
    </svg>
  );
}
