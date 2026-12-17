"use client";
/**
 * DadaDadi — হারানো শব্দের প্রাণ। বড়, সামনে বসা দাদা-দাদি (মাচায় বসা),
 * মুদির দোকান আর গ্রামীণ জীবনের টুকরো দৃশ্য। Procedural SVG, no assets.
 * Origin = আসনের মাঝখান। Figure ~340px tall at scale 1.
 */
import type { RefObject } from "react";

export function DadaFigure({ speaking, mouthRef, onTap }: {
  speaking?: boolean;
  mouthRef?: RefObject<SVGEllipseElement | null>;
  onTap?: () => void;
}) {
  return (
    <g className={speaking ? "hs-speaking" : undefined} onClick={onTap}
      style={onTap ? { cursor: "pointer" } : undefined} role={onTap ? "button" : undefined}
      aria-label={onTap ? "দাদার কণ্ঠ শুনুন" : undefined}>
      {/* মাচা */}
      <rect x="-105" y="88" width="210" height="16" rx="6" fill="#8a6238" />
      <path d="M-105 96 h210" stroke="#6e4c28" strokeWidth="3" />
      {[-88, -44, 0, 44, 88].map((x) => <path key={x} d={`M${x} 88 v16`} stroke="#6e4c28" strokeWidth="3" />)}
      <path d="M-88 104 l-10 44 M88 104 l10 44" stroke="#6e4c28" strokeWidth="10" strokeLinecap="round" />
      {/* লাঠি পাশে হেলান */}
      <path d="M96 148 L78 -38 q-2 -18 14 -20" stroke="#7a5230" strokeWidth="8" fill="none" strokeLinecap="round" />
      {/* পা গুটিয়ে বসা — লুঙ্গি */}
      <path d="M-88 92 q6 -52 44 -60 h88 q38 8 44 60 q-88 20 -176 0z" fill="url(#hs-lungi)" stroke="#2e5e4e" strokeWidth="3" />
      <path d="M-88 92 q88 20 176 0 l-4 14 q-84 16 -168 0z" fill="#2e5e4e" opacity="0.5" />
      <ellipse cx="-58" cy="104" rx="24" ry="10" fill="#a9744f" />
      <ellipse cx="58" cy="104" rx="24" ry="10" fill="#a9744f" />
      <g className="hs-breathe">
        {/* পাঞ্জাবি */}
        <path d="M-52 44 q-8 -84 20 -104 h64 q28 20 20 104 q-52 14 -104 0z" fill="#f6edd4" stroke="#cbbd97" strokeWidth="3" />
        <path d="M0 -60 v100" stroke="#cbbd97" strokeWidth="3" />
        {[-38, -14, 10, 34].map((y) => <circle key={y} cx="0" cy={y} r="3.6" fill="#8a7a52" />)}
        <rect x="-40" y="6" width="26" height="30" rx="4" fill="none" stroke="#cbbd97" strokeWidth="2.5" />
        {/* গামছা কাঁধে */}
        <path d="M-52 -52 q-12 58 2 108 l24 -6 q-12 -54 -6 -100z" fill="url(#hs-gamchha)" />
        {/* বাঁ হাতে হাতপাখা — অলস বাতাস */}
        <g className={speaking ? undefined : "hs-fan"} style={{ transformOrigin: "-48px -34px" }}>
          <path d="M-48 -34 q-34 22 -38 62" stroke="#efe3c4" strokeWidth="21" fill="none" strokeLinecap="round" />
          <circle cx="-85" cy="32" r="12" fill="#a9744f" />
          <g transform="translate(-92 6) rotate(-24)">
            <path d="M0 26 L-34 -34 a40 40 0 0 1 68 0z" fill="#e8cf8f" stroke="#b98d4f" strokeWidth="3" />
            {[-24, -12, 0, 12, 24].map((x) => <path key={x} d={`M0 24 L${x} -30`} stroke="#b98d4f" strokeWidth="2.4" />)}
            <path d="M-30 -18 a34 34 0 0 1 60 0" stroke="#d64541" strokeWidth="4" fill="none" />
          </g>
        </g>
        {/* ডান হাত — কথা বললে ইশারা */}
        <g className="hs-arm" style={{ transformOrigin: "48px -40px" }}>
          <path d="M48 -40 q36 26 40 76" stroke="#efe3c4" strokeWidth="21" fill="none" strokeLinecap="round" />
          <circle cx="89" cy="42" r="12.5" fill="#a9744f" />
          <path d="M89 42 q14 -4 18 -16" stroke="#a9744f" strokeWidth="7" fill="none" strokeLinecap="round" />
        </g>
        {/* মাথা */}
        <circle cx="-40" cy="-104" r="9" fill="#a9744f" /><circle cx="40" cy="-104" r="9" fill="#a9744f" />
        <circle cx="0" cy="-106" r="42" fill="#b9835a" />
        <path d="M-42 -106 a42 42 0 0 1 84 0 l0 4 a42 30 0 0 1 -84 0z" fill="#c48e63" opacity="0.55" />
        {/* সাদা দাড়ি */}
        <path d="M-38 -92 q-8 66 38 80 q46 -14 38 -80 q-18 18 -38 18 q-20 0 -38 -18z" fill="#f7f4ec" />
        {[-24, -12, 0, 12, 24].map((x) => <path key={x} d={`M${x} -70 q${x * 0.2} 30 ${x * 0.5} 48`} stroke="#ddd6c4" strokeWidth="3" fill="none" />)}
        {/* টুপি */}
        <path d="M-41 -122 a42 42 0 0 1 82 0 l0 10 h-82z" fill="#fdfbf4" stroke="#d8d2c0" strokeWidth="3" />
        {[-28, -14, 0, 14, 28].map((x) => <g key={x}><circle cx={x} cy="-134" r="3" fill="#cfc7ac" /><circle cx={x} cy="-122" r="2.4" fill="#cfc7ac" /></g>)}
        {/* ভ্রু, চশমা, চোখ */}
        <path d="M-30 -126 q12 -6 22 -2 M8 -128 q12 -4 22 2" stroke="#efe9da" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g className="hs-eyes" style={{ transformOrigin: "0px -110px" }}>
          <circle cx="-17" cy="-110" r="4.6" fill="#26221c" /><circle cx="17" cy="-110" r="4.6" fill="#26221c" />
          <circle cx="-15.5" cy="-111.5" r="1.5" fill="#fff" /><circle cx="18.5" cy="-111.5" r="1.5" fill="#fff" />
        </g>
        <circle cx="-17" cy="-110" r="13.5" fill="#ffffff" opacity="0.14" />
        <circle cx="17" cy="-110" r="13.5" fill="#ffffff" opacity="0.14" />
        <circle cx="-17" cy="-110" r="13.5" fill="none" stroke="#4a4033" strokeWidth="3" />
        <circle cx="17" cy="-110" r="13.5" fill="none" stroke="#4a4033" strokeWidth="3" />
        <path d="M-3 -110 h6 M-30 -114 l-10 -5 M30 -114 l10 -5" stroke="#4a4033" strokeWidth="3" />
        <path d="M0 -106 q5 12 -2 18" stroke="#96683f" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <ellipse cx="-30" cy="-88" rx="8" ry="5" fill="#d99a72" opacity="0.65" />
        <ellipse cx="30" cy="-88" rx="8" ry="5" fill="#d99a72" opacity="0.65" />
        {/* মুখ — লিপ-সিঙ্ক */}
        <ellipse ref={mouthRef} cx="0" cy="-76" rx="10" ry="6.5" fill="#7c3f36"
          style={{ transformOrigin: "center", transformBox: "fill-box", transform: "scaleY(0.25)" }} />
      </g>
    </g>
  );
}

export function DadiFigure({ speaking, mouthRef, onTap }: {
  speaking?: boolean;
  mouthRef?: RefObject<SVGEllipseElement | null>;
  onTap?: () => void;
}) {
  return (
    <g className={speaking ? "hs-speaking" : undefined} onClick={onTap}
      style={onTap ? { cursor: "pointer" } : undefined} role={onTap ? "button" : undefined}
      aria-label={onTap ? "দাদির কণ্ঠ শুনুন" : undefined}>
      {/* মাচা */}
      <rect x="-105" y="88" width="210" height="16" rx="6" fill="#8a6238" />
      <path d="M-105 96 h210" stroke="#6e4c28" strokeWidth="3" />
      {[-88, -44, 0, 44, 88].map((x) => <path key={x} d={`M${x} 88 v16`} stroke="#6e4c28" strokeWidth="3" />)}
      <path d="M-88 104 l-10 44 M88 104 l10 44" stroke="#6e4c28" strokeWidth="10" strokeLinecap="round" />
      {/* শাড়ির নিচের অংশ, পা গুটিয়ে */}
      <path d="M-92 94 q4 -70 34 -92 h116 q30 22 34 92 q-92 22 -184 0z" fill="#0f766e" />
      <path d="M-92 94 q92 22 184 0 l-3 15 q-89 18 -178 0z" fill="#b91c4c" />
      <path d="M-92 94 q92 22 184 0" stroke="#f6c453" strokeWidth="4" fill="none" />
      {[-64, -32, 0, 32, 64].map((x) => <circle key={x} cx={x} cy={66 + Math.abs(x) * 0.12} r="5" fill="#f6c453" opacity="0.75" />)}
      <ellipse cx="-56" cy="106" rx="22" ry="9" fill="#a9744f" />
      <ellipse cx="56" cy="106" rx="22" ry="9" fill="#a9744f" />
      <g className="hs-breathe" style={{ animationDelay: "0.7s" }}>
        {/* গায়ের শাড়ি + আঁচল */}
        <path d="M-46 20 q-6 -66 16 -84 h60 q22 18 16 84 q-46 12 -92 0z" fill="#0d6a62" />
        <path d="M30 -62 q-52 42 -66 108 l30 10 q16 -58 52 -94z" fill="#14919b" />
        <path d="M30 -62 q-52 42 -66 108" stroke="#f6c453" strokeWidth="6" fill="none" />
        <path d="M30 -62 q-52 42 -66 108" stroke="#b91c4c" strokeWidth="2.4" fill="none" strokeDasharray="7 6" />
        {/* বাঁ হাত + চুড়ি */}
        <path d="M-40 -36 q-34 34 -30 78" stroke="#0d6a62" strokeWidth="20" fill="none" strokeLinecap="round" />
        <circle cx="-69" cy="48" r="11.5" fill="#a9744f" />
        {[-6, 0, 6].map((o) => <circle key={o} cx={-71} cy={34 + o} r="9" fill="none" stroke="#f6c453" strokeWidth="3.6" />)}
        {/* ডান হাত — কথা বললে ইশারা */}
        <g className="hs-arm" style={{ transformOrigin: "42px -38px" }}>
          <path d="M42 -38 q34 32 30 76" stroke="#0d6a62" strokeWidth="20" fill="none" strokeLinecap="round" />
          <circle cx="72" cy="44" r="12" fill="#a9744f" />
          {[-6, 0, 6].map((o) => <circle key={o} cx={73} cy={30 + o} r="9" fill="none" stroke="#f6c453" strokeWidth="3.6" />)}
        </g>
        {/* মাথা */}
        <circle cx="-39" cy="-106" r="8.5" fill="#a9744f" /><circle cx="39" cy="-106" r="8.5" fill="#a9744f" />
        <circle cx="0" cy="-108" r="41" fill="#b9835a" />
        {/* খোঁপা */}
        <circle cx="38" cy="-134" r="16" fill="#3a332c" />
        <circle cx="38" cy="-134" r="16" fill="none" stroke="#9a9184" strokeWidth="3" strokeDasharray="5 6" />
        <circle cx="38" cy="-134" r="5" fill="#f2a7c3" />
        {/* আঁচল মাথায় */}
        <path d="M-42 -116 a42 42 0 0 1 78 -18 q10 40 -6 68 q4 -46 -20 -62 q-30 -16 -52 12z" fill="#0f766e" />
        <path d="M-42 -116 a42 42 0 0 1 78 -18" stroke="#b91c4c" strokeWidth="7" fill="none" />
        <path d="M-42 -116 a42 42 0 0 1 78 -18" stroke="#f6c453" strokeWidth="2.4" fill="none" strokeDasharray="6 6" />
        <circle cx="0" cy="-132" r="5" fill="#b91c4c" />
        {/* চশমা, চোখ, কানের দুল */}
        <g className="hs-eyes" style={{ transformOrigin: "0px -112px", animationDelay: "1.6s" }}>
          <circle cx="-16" cy="-112" r="4.4" fill="#26221c" /><circle cx="16" cy="-112" r="4.4" fill="#26221c" />
          <circle cx="-14.5" cy="-113.5" r="1.4" fill="#fff" /><circle cx="17.5" cy="-113.5" r="1.4" fill="#fff" />
        </g>
        <circle cx="-16" cy="-112" r="12.8" fill="#ffffff" opacity="0.14" />
        <circle cx="16" cy="-112" r="12.8" fill="#ffffff" opacity="0.14" />
        <circle cx="-16" cy="-112" r="12.8" fill="none" stroke="#6b4a2b" strokeWidth="3" />
        <circle cx="16" cy="-112" r="12.8" fill="none" stroke="#6b4a2b" strokeWidth="3" />
        <path d="M-3 -112 h6" stroke="#6b4a2b" strokeWidth="3" />
        <circle cx="-40" cy="-94" r="4.5" fill="#f6c453" /><circle cx="40" cy="-94" r="4.5" fill="#f6c453" />
        <path d="M0 -108 q5 11 -2 16" stroke="#96683f" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <ellipse cx="-28" cy="-90" rx="8" ry="5" fill="#d99a72" opacity="0.65" />
        <ellipse cx="28" cy="-90" rx="8" ry="5" fill="#d99a72" opacity="0.65" />
        <ellipse ref={mouthRef} cx="0" cy="-82" rx="9.2" ry="6" fill="#8a3b34"
          style={{ transformOrigin: "center", transformBox: "fill-box", transform: "scaleY(0.25)" }} />
      </g>
      {/* কোলে কুলা — চাল বাছা (অলস জীবন) */}
      <g className={speaking ? undefined : "hs-kula"} style={{ transformOrigin: "0px 62px" }}>
        <path d="M-58 44 q58 34 116 0 q-10 30 -58 34 q-48 -4 -58 -34z" fill="#d9b36a" stroke="#a8843c" strokeWidth="3" />
        {[-38, -19, 0, 19, 38].map((x) => <path key={x} d={`M${x} 52 q${x * 0.15} 14 ${x * 0.3} 22`} stroke="#a8843c" strokeWidth="2.4" fill="none" />)}
        {[-34, -18, -4, 12, 28, 40].map((x, i) => (
          <ellipse key={x} cx={x} cy={52 + (i % 3) * 5} rx="6" ry="3" fill="#fdf6e0" transform={`rotate(${i * 24} ${x} 54)`} />
        ))}
      </g>
    </g>
  );
}


export function VillageDefs() {
  return (
    <defs>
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
      <radialGradient id="hs-lampglow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffd97a" stopOpacity="0.85" /><stop offset="100%" stopColor="#ffd97a" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** মুদির দোকান + চায়ের স্টল — origin দোকানের মাটির মাঝখান, প্রস্থ ~300 */
export function MudirDokan({ night }: { night?: boolean }) {
  const wood = night ? "#5d4430" : "#8a6238";
  const wall = night ? "#6e5138" : "#c49a68";
  return (
    <g>
      {/* চাল */}
      <path d="M-168 -196 L0 -252 L168 -196 L148 -178 L0 -228 L-148 -178Z" fill="url(#hs-tin)" stroke="#7d979d" strokeWidth="2.5" />
      {/* সাইনবোর্ড */}
      <rect x="-118" y="-206" width="236" height="40" rx="7" fill="#14532d" stroke="#f6c453" strokeWidth="3" />
      <text x="0" y="-178" textAnchor="middle" fontSize="27" fontWeight="800" fill="#fdf6e0">মুদির দোকান</text>
      {/* ঘর */}
      <rect x="-148" y="-178" width="296" height="178" fill={wall} />
      <rect x="-148" y="-178" width="296" height="178" fill="#000" opacity={night ? 0.22 : 0.05} />
      {/* খোলা সামনে + তাক */}
      <rect x="-132" y="-158" width="264" height="118" fill={night ? "#3a2a1c" : "#6e4c28"} />
      {[-128, -88, -48].map((y) => <rect key={y} x="-132" y={y} width="264" height="7" fill={wood} />)}
      {/* বয়াম/বোতল */}
      {[-118, -88, -58, -28, 2, 32, 62, 92].map((x, i) => (
        <g key={x}>
          <rect x={x} y={-156 + (i % 2) * 4} width="20" height="26" rx="5"
            fill={["#e8a33d", "#c2410c", "#65a30d", "#0e7490", "#be185d", "#a16207", "#15803d", "#7c2d12"][i]} opacity="0.92" />
          <rect x={x + 4} y={-162 + (i % 2) * 4} width="12" height="7" rx="2" fill="#3f2d1c" />
        </g>
      ))}
      {[-112, -76, -40, -4, 32, 68, 100].map((x, i) => (
        <rect key={x} x={x} y="-116" width="24" height="26" rx="3"
          fill={["#f6c453", "#e8e3d3", "#d64541", "#7fb069", "#f2a7c3", "#e8a33d", "#a7c4bc"][i]} />
      ))}
      {/* ঝুলন্ত প্যাকেটের মালা */}
      <path d="M-132 -158 Q0 -138 132 -158" stroke="#3f2d1c" strokeWidth="2.5" fill="none" />
      {[-110, -78, -46, -14, 18, 50, 82, 112].map((x, i) => (
        <g key={x} className="hs-sway" style={{ animationDelay: `${i * 0.45}s` }}>
          <rect x={x - 11} y={-152 + Math.abs(x) * 0.06} width="22" height="30" rx="3"
            fill={["#d64541", "#f6c453", "#2e7d5b", "#e88a3d", "#be185d", "#0e7490", "#65a30d", "#c2410c"][i]} />
          <circle cx={x} cy={-140 + Math.abs(x) * 0.06} r="6" fill="#fdf6e0" opacity="0.9" />
        </g>
      ))}
      {/* কাউন্টার + বস্তা */}
      <rect x="-140" y="-42" width="280" height="16" rx="4" fill={wood} />
      {[-108, -64, 78, 116].map((x, i) => (
        <g key={x}><path d={`M${x - 18} 0 q2 -34 18 -38 q16 4 18 38z`} fill={["#d9c9a3", "#cbb98f", "#d9c9a3", "#b7a67e"][i]} />
          <ellipse cx={x} cy="-36" rx="15" ry="6" fill={["#f2d24b", "#e8e3d3", "#c98a4b", "#8a6a45"][i]} /></g>
      ))}
      {/* চায়ের কেতলি + কাপ */}
      <g transform="translate(28 -42)">
        <path d="M-16 0 q-4 -22 8 -28 h18 q12 6 8 28z" fill="#9db4b8" stroke="#6e868c" strokeWidth="2.5" />
        <path d="M16 -20 q16 -4 20 8" stroke="#6e868c" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M-14 -18 q-14 2 -16 12" stroke="#6e868c" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path className="hs-steam" d="M2 -34 q-5 -12 2 -20 q6 -8 1 -16" stroke="#ffffff" strokeWidth="3.4" fill="none" opacity="0.75" strokeLinecap="round" />
        {[34, 52].map((x) => <g key={x}><path d={`M${x} 0 h15 l-2.5 -11 h-10z`} fill="#fdf6e0" stroke="#c9b98f" strokeWidth="2" />
          <path d={`M${x + 2} -9 h11`} stroke="#a15c2c" strokeWidth="3" /></g>)}
      </g>
      {/* বেঞ্চ */}
      <rect x="-128" y="14" width="150" height="11" rx="4" fill={wood} />
      <path d="M-114 25 v24 M8 25 v24" stroke={wood} strokeWidth="9" strokeLinecap="round" />
      {/* হারিকেন */}
      <circle cx="128" cy="-118" r="46" fill="url(#hs-lampglow)" opacity={night ? 0.95 : 0.35} />
      <g transform="translate(128 -118)">
        <path d="M-11 -16 h22 l4 32 h-30z" fill="#3f4a4a" />
        <ellipse cx="0" cy="1" rx="7" ry="11" fill="#ffd97a" className="hs-flame" />
        <rect x="-13" y="16" width="26" height="7" rx="3" fill="#2f3838" />
      </g>
    </g>
  );
}

/** গ্রামীণ জীবনের টুকরো: গরু, ছাগল, মুরগি, রিকশা-ভ্যান, টিউবওয়েল, কাপড়ের দড়ি */
export function VillageLife({ night }: { night?: boolean }) {
  const dark = night ? "#2c241c" : "#5d4630";
  return (
    <g>
      {/* কাপড় শুকানোর দড়ি */}
      <path d="M-392 -238 Q-300 -214 -208 -238" stroke={dark} strokeWidth="3" fill="none" />
      {[[-372, "#d64541"], [-332, "#f6c453"], [-292, "#2e7d5b"], [-252, "#f2a7c3"]].map(([x, c], i) => (
        <path key={i} className="hs-sway" style={{ animationDelay: `${i * 0.6}s` }}
          d={`M${x} ${-232 + Math.abs(Number(x) + 300) * 0.14} h34 v52 q-17 9 -34 0z`} fill={String(c)} opacity="0.94" />
      ))}
      {/* টিউবওয়েল */}
      <g transform="translate(-330 0)">
        <rect x="-7" y="-96" width="14" height="96" rx="5" fill="#3f6b5a" />
        <path d="M0 -96 q34 -16 52 6" stroke="#3f6b5a" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M-6 -84 q-40 -22 -58 -6" stroke="#2e5244" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M46 -88 v22" stroke="#7fc4d8" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
        <ellipse cx="46" cy="-58" rx="26" ry="7" fill="#7fc4d8" opacity="0.7" />
        <path d="M24 -64 h44 l-6 26 h-32z" fill="#b91c4c" opacity="0.9" />
      </g>
      {/* গরু */}
      <g transform="translate(292 -6)">
        <ellipse cx="0" cy="-58" rx="62" ry="34" fill={night ? "#8a7a68" : "#e8e0d0"} />
        <ellipse cx="-22" cy="-66" rx="26" ry="18" fill={night ? "#5d4c3a" : "#a8845f"} />
        <ellipse cx="30" cy="-48" rx="18" ry="13" fill={night ? "#5d4c3a" : "#a8845f"} />
        <path d="M-44 -30 v34 M-24 -26 v30 M34 -26 v30 M52 -32 v36" stroke={night ? "#8a7a68" : "#e8e0d0"} strokeWidth="11" strokeLinecap="round" />
        <g className="hs-bob">
          <ellipse cx="76" cy="-78" rx="24" ry="19" fill={night ? "#8a7a68" : "#e8e0d0"} />
          <ellipse cx="94" cy="-68" rx="13" ry="10" fill="#d9b8a3" />
          <circle cx="70" cy="-84" r="3.4" fill="#26221c" />
          <path d="M60 -94 q-10 -14 -22 -14 M84 -96 q4 -16 16 -20" stroke="#cbbd97" strokeWidth="6" fill="none" strokeLinecap="round" />
          <ellipse cx="52" cy="-82" rx="11" ry="6" fill="#d9b8a3" transform="rotate(-28 52 -82)" />
        </g>
        <path className="hs-sway" d="M-60 -74 q-12 34 -4 62" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="58" cy="-52" r="6" fill="#f6c453" />
      </g>
      {/* ছাগল */}
      <g transform="translate(168 2)">
        <ellipse cx="0" cy="-34" rx="34" ry="20" fill={night ? "#6e5a48" : "#b08968"} />
        <path d="M-24 -18 v22 M-10 -15 v19 M18 -15 v19 M30 -20 v24" stroke={night ? "#6e5a48" : "#b08968"} strokeWidth="7" strokeLinecap="round" />
        <g className="hs-bob" style={{ animationDelay: "0.8s" }}>
          <ellipse cx="44" cy="-50" rx="15" ry="12" fill={night ? "#6e5a48" : "#b08968"} />
          <path d="M36 -60 q-4 -14 -14 -18 M48 -62 q2 -14 12 -20" stroke="#e8e0d0" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="42" cy="-52" r="2.6" fill="#26221c" />
          <path d="M52 -40 q2 10 -3 16" stroke="#e8e0d0" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
        <path d="M-32 -44 q-10 -8 -8 -20" stroke={dark} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      {/* মুরগি */}
      {[[-196, 6, "#e8e0d0"], [-150, 12, "#c96f3b"], [-108, 4, "#8a5a3b"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="-16" rx="19" ry="13" fill={String(c)} />
          <path d="M-16 -22 q-14 -14 -8 -26 q10 8 14 20z" fill={String(c)} opacity="0.85" />
          <g className="hs-peck" style={{ animationDelay: `${i * 0.7}s`, transformOrigin: "14px -26px" }}>
            <circle cx="18" cy="-30" r="8" fill={String(c)} />
            <path d="M25 -30 l10 3 l-10 4z" fill="#e8a33d" />
            <circle cx="20" cy="-32" r="1.8" fill="#26221c" />
            <path d="M13 -38 q3 -7 8 -5 q4 3 1 8" fill="#d64541" />
          </g>
          <path d="M-6 -4 v8 M6 -4 v8" stroke="#e8a33d" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      ))}
      {/* রিকশা-ভ্যান */}
      <g transform="translate(-452 -2)">
        <rect x="-58" y="-64" width="116" height="12" rx="4" fill="#8a6238" />
        {[-44, -16, 12, 40].map((x) => <path key={x} d={`M${x} -64 v-16`} stroke="#6e4c28" strokeWidth="5" />)}
        <path d="M-52 -80 h104" stroke="#6e4c28" strokeWidth="5" />
        <circle cx="-34" cy="-22" r="23" fill="none" stroke={dark} strokeWidth="6" />
        <circle cx="40" cy="-22" r="23" fill="none" stroke={dark} strokeWidth="6" />
        {[-34, 40].map((cx) => [0, 60, 120].map((a) => (
          <path key={`${cx}-${a}`} d={`M${cx - 20 * Math.cos((a * Math.PI) / 180)} ${-22 - 20 * Math.sin((a * Math.PI) / 180)} L${cx + 20 * Math.cos((a * Math.PI) / 180)} ${-22 + 20 * Math.sin((a * Math.PI) / 180)}`} stroke={dark} strokeWidth="3" />
        )))}
        <path d="M58 -58 q34 -6 44 14" stroke={dark} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M-30 -64 q4 -26 26 -30 q24 4 28 30z" fill="#d9c9a3" />
        <ellipse cx="0" cy="-92" rx="24" ry="8" fill="#f2d24b" />
      </g>
    </g>
  );
}
