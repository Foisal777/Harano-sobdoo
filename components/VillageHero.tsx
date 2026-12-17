export default function VillageHero() {
  const flies = Array.from({length:26},(_,i)=>({x:(i*173)%1160+20,y:150+(i*67)%190,r:1.6+(i%3),d:(i%7)*0.35}));
  return (
    <svg viewBox="0 0 1200 430" className="w-full block rounded-3xl" role="img" aria-label="সন্ধ্যার বাংলার গ্রাম: টিনের চালের ঘর, ধানক্ষেত, পুকুরে নৌকা, বটগাছ, হারিকেন ও জোনাকি" style={{boxShadow:"0 24px 60px rgba(0,0,0,.5)"}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2547"/><stop offset=".55" stopColor="#5b3a5e"/><stop offset="1" stopColor="#e88a3d"/></linearGradient>
        <linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a9e43"/><stop offset="1" stopColor="#2e5d34"/></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffd98a" stopOpacity=".95"/><stop offset="1" stopColor="#ffd98a" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="1200" height="430" fill="url(#sky)"/>
      <circle cx="1010" cy="78" r="34" fill="#f6ecd9" opacity=".92"/><circle cx="996" cy="68" r="30" fill="#3a2c55" opacity=".35"/>
      {Array.from({length:60},(_,i)=><circle key={i} cx={(i*197)%1200} cy={(i*53)%150+8} r={i%5===0?1.8:1} fill="#fff" opacity=".75"/>)}
      <path d="M0,270 Q200,225 420,252 T840,244 T1200,258 L1200,430 L0,430Z" fill="#274a2e"/>
      <path d="M0,318 Q300,288 620,306 T1200,300 L1200,430 L0,430Z" fill="url(#field)"/>
      {Array.from({length:9},(_,i)=><path key={i} d={`M${i*150-40},430 Q${i*150+60},${330+i%3*12} ${i*150+190},430`} stroke="#9fbf5a" strokeWidth="3" fill="none" opacity=".5"/>)}
      <ellipse cx="905" cy="368" rx="215" ry="42" fill="#2c4a72"/><ellipse cx="905" cy="362" rx="190" ry="34" fill="#3a6396" opacity=".8"/>
      <g><path d="M820,366 Q905,388 990,366 L962,350 L850,350Z" fill="#6b4429"/><rect x="898" y="318" width="5" height="36" fill="#4a2f1c"/><path d="M903,318 L940,348 L903,348Z" fill="#f6ecd9" opacity=".9"/></g>
      <g>{/* mud house tin roof */}
        <rect x="180" y="238" width="190" height="96" fill="#9a6a44"/><rect x="180" y="238" width="190" height="96" fill="#000" opacity=".08"/>
        <path d="M158,242 L275,182 L392,242Z" fill="#7d8a96"/><path d="M158,242 L275,182 L392,242" stroke="#aeb9c2" strokeWidth="4" fill="none"/>
        <rect x="252" y="278" width="42" height="56" fill="#4a2f1c"/><rect x="202" y="262" width="34" height="34" fill="#ffd98a"/><rect x="318" y="262" width="34" height="34" fill="#ffd98a" opacity=".85"/>
        <path d="M202,279h34M219,262v34M318,279h34M335,262v34" stroke="#6b4429" strokeWidth="3"/>
        <circle cx="392" cy="300" r="52" fill="url(#lamp)"/><text x="382" y="308" fontSize="26">🏮</text>
      </g>
      <g>{/* banyan */}
        <path d="M585,340 C580,290 575,255 560,225 M585,340 C592,292 600,258 620,230 M585,340 L585,240" stroke="#4a3421" strokeWidth="13" fill="none" strokeLinecap="round"/>
        <ellipse cx="588" cy="205" rx="118" ry="58" fill="#1f4d2c"/><ellipse cx="540" cy="188" rx="74" ry="42" fill="#2e6b3c"/><ellipse cx="645" cy="190" rx="70" ry="40" fill="#265c34"/>
        {Array.from({length:8},(_,i)=><path key={i} d={`M${505+i*24},235 q4,44 -2,78`} stroke="#3a2a18" strokeWidth="3" fill="none" opacity=".7"/>)}
      </g>
      <g stroke="#2e6b3c" strokeWidth="7" strokeLinecap="round"><path d="M90,345 q-6,-70 -26,-104"/><path d="M90,345 q2,-76 22,-112"/><path d="M90,345 q-16,-60 -48,-84"/></g>
      <g><ellipse cx="470" cy="348" rx="46" ry="30" fill="#c9a44e"/><path d="M432,348 q38,-52 76,0" fill="#dcbc66"/></g>
      <path d="M0,398 Q360,372 700,392 T1200,388 L1200,430 L0,430Z" fill="#5d4030"/>
      {flies.map((f,i)=><circle key={i} className="firefly" cx={f.x} cy={f.y} r={f.r} fill="#ffe58a" style={{animationDelay:`${f.d}s`}}/>)}
    </svg>
  );
}
