import { DadaFigure, DadiFigure, MudirDokan, VillageLife, VillageDefs } from "./DadaDadi";

/**
 * Home hero — সন্ধ্যার গ্রাম: সামনে বড় দাদা-দাদি মাচায় বসা, পাশে মুদির দোকান,
 * গরু-ছাগল-মুরগি, টিউবওয়েল, রিকশা-ভ্যান, পুকুরে নৌকা, ধানক্ষেত, জোনাকি।
 */
export default function VillageHero() {
  const flies = Array.from({ length: 30 }, (_, i) => ({ x: (i * 173) % 1160 + 20, y: 170 + (i * 67) % 260, r: 1.6 + (i % 3), d: (i % 7) * 0.35 }));
  return (
    <svg viewBox="0 0 1200 560" className="w-full block rounded-3xl" role="img"
      aria-label="সন্ধ্যার বাংলার গ্রাম: উঠানে মাচায় বসা দাদা ও দাদি, পাশে মুদির দোকান, গরু-ছাগল-মুরগি, টিউবওয়েল, পুকুরে নৌকা, ধানক্ষেত, হারিকেন ও জোনাকি"
      style={{ boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2547" /><stop offset=".55" stopColor="#5b3a5e" /><stop offset="1" stopColor="#e88a3d" /></linearGradient>
        <linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a9e43" /><stop offset="1" stopColor="#2e5d34" /></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffd98a" stopOpacity=".95" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
      </defs>
      <VillageDefs />
      <rect width="1200" height="560" fill="url(#sky)" />
      <circle cx="1050" cy="72" r="32" fill="#f6ecd9" opacity=".92" /><circle cx="1037" cy="63" r="28" fill="#3a2c55" opacity=".35" />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 197) % 1200} cy={(i * 53) % 150 + 8} r={i % 5 === 0 ? 1.8 : 1} fill="#fff" opacity=".75" />)}
      {/* পাখি */}
      {[[210, 92], [268, 74], [330, 100], [880, 66]].map(([x, y], i) => (
        <path key={i} d={`M${x - 13} ${y} q13 -11 26 0 q13 -11 26 0`} stroke="#2c2340" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      ))}
      <path d="M0,300 Q220,252 460,282 T900,272 T1200,290 L1200,560 L0,560Z" fill="#274a2e" />
      <path d="M0,352 Q320,318 660,340 T1200,334 L1200,560 L0,560Z" fill="url(#field)" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 150 - 40},560 Q${i * 150 + 60},${366 + (i % 3) * 12} ${i * 150 + 190},560`} stroke="#9fbf5a" strokeWidth="3" fill="none" opacity=".45" />)}

      {/* মাটির ঘর (পেছনে বাঁয়ে) */}
      <g>
        <rect x="52" y="272" width="176" height="92" fill="#9a6a44" />
        <path d="M32,276 L140,218 L248,276Z" fill="#7d8a96" /><path d="M32,276 L140,218 L248,276" stroke="#aeb9c2" strokeWidth="4" fill="none" />
        <rect x="118" y="312" width="40" height="52" fill="#4a2f1c" />
        <rect x="72" y="296" width="32" height="32" fill="#ffd98a" /><rect x="182" y="296" width="32" height="32" fill="#ffd98a" opacity=".85" />
        <path d="M72,312h32M88,296v32M182,312h32M198,296v32" stroke="#6b4429" strokeWidth="3" />
        <path className="hs-steam" d="M206 252 q-7 -16 2 -26 q8 -10 2 -22" stroke="#fff" strokeWidth="5" fill="none" opacity=".55" strokeLinecap="round" />
        <circle cx="252" cy="330" r="46" fill="url(#lamp)" /><text x="240" y="340" fontSize="26">🏮</text>
      </g>

      {/* বটগাছ (পেছনে ডানে) */}
      <g>
        <path d="M1018,392 C1012,332 1006,292 990,258 M1018,392 C1026,336 1036,298 1058,266 M1018,392 L1018,272" stroke="#4a3421" strokeWidth="14" fill="none" strokeLinecap="round" />
        <ellipse cx="1022" cy="232" rx="122" ry="60" fill="#1f4d2c" /><ellipse cx="968" cy="214" rx="76" ry="44" fill="#2e6b3c" /><ellipse cx="1080" cy="216" rx="72" ry="42" fill="#265c34" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${940 + i * 24},262 q4,46 -2,82`} stroke="#3a2a18" strokeWidth="3" fill="none" opacity=".7" />)}
      </g>

      {/* মুদির দোকান (ডানে) */}
      <g transform="translate(930 478) scale(0.92)"><MudirDokan night /></g>

      {/* পুকুর + নৌকা + হাঁস (বাঁয়ে সামনে) */}
      <ellipse cx="178" cy="508" rx="196" ry="40" fill="#2c4a72" /><ellipse cx="178" cy="502" rx="172" ry="32" fill="#3a6396" opacity=".85" />
      <g><path d="M96,502 Q178,524 260,502 L234,486 L124,486Z" fill="#6b4429" /><rect x="172" y="448" width="5" height="40" fill="#4a2f1c" /><path d="M177,448 L216,482 L177,482Z" fill="#f6ecd9" opacity=".92" /></g>
      {[[292, 492], [330, 508], [262, 520]].map(([x, y], i) => (
        <g key={i} className="hs-bob" style={{ animationDelay: `${i * 0.9}s` }}>
          <ellipse cx={x} cy={y} rx="17" ry="10" fill="#f3ead2" />
          <circle cx={x + 15} cy={y - 9} r="7" fill="#f3ead2" />
          <path d={`M${x + 21} ${y - 9} l11 2.5 l-11 3.5z`} fill="#e8a33d" />
          <circle cx={x + 16} cy={y - 11} r="1.7" fill="#26221c" />
        </g>
      ))}

      {/* উঠান */}
      <path d="M300,560 Q600,492 900,560Z" fill="#8a6238" opacity=".55" />
      <ellipse cx="600" cy="528" rx="330" ry="40" fill="#a87c4c" opacity=".8" />
      <g fill="none" stroke="#fffaf0" strokeWidth="3" opacity=".85">
        <circle cx="600" cy="530" r="30" /><circle cx="600" cy="530" r="19" strokeDasharray="5 6" />
      </g>

      {/* গ্রামীণ জীবন: কাপড়ের দড়ি, টিউবওয়েল, গরু-ছাগল-মুরগি, ভ্যান */}
      <g transform="translate(600 512) scale(0.78)"><VillageLife night /></g>

      {/* খড়ের গাদা */}
      <g><ellipse cx="392" cy="452" rx="48" ry="34" fill="#c9a44e" /><path d="M348,452 q44,-58 88,0" fill="#dcbc66" /></g>

      {/* দাদা-দাদি — বড়, মাঝখানে, মাচায় বসা */}
      <ellipse cx="505" cy="522" rx="118" ry="16" fill="#000" opacity=".28" />
      <ellipse cx="700" cy="522" rx="118" ry="16" fill="#000" opacity=".28" />
      <g transform="translate(505 402) scale(1.02)"><DadaFigure /></g>
      <g transform="translate(700 402) scale(1.02)"><DadiFigure /></g>
      <text x="505" y="548" textAnchor="middle" fontSize="21" fontWeight="800" fill="#fdf6e0">দাদা</text>
      <text x="700" y="548" textAnchor="middle" fontSize="21" fontWeight="800" fill="#fdf6e0">দাদি</text>

      {/* স্বাগত বক্তব্য-বুদবুদ */}
      <g className="floaty">
        <rect x="392" y="118" width="416" height="66" rx="24" fill="#fdf6e0" />
        <path d="M520 182 l-14 30 l44 -26z" fill="#fdf6e0" />
        <text x="600" y="146" textAnchor="middle" fontSize="25" fontWeight="800" fill="#4a3220">আসসালামু আলাইকুম! উঠানে আসো,</text>
        <text x="600" y="174" textAnchor="middle" fontSize="23" fontWeight="700" fill="#7a4a21">আমাদের মুখের শব্দ শুনি 🌾</text>
      </g>

      {flies.map((f, i) => <circle key={i} className="firefly" cx={f.x} cy={f.y} r={f.r} fill="#ffe58a" style={{ animationDelay: `${f.d}s` }} />)}
    </svg>
  );
}
