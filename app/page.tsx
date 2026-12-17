import Link from "next/link";
import VillageHero from "@/components/VillageHero";
import SearchBox from "@/components/SearchBox";
import BdMap from "@/components/BdMap";
import VoiceCard from "@/components/VoiceCard";
import { DemoNotice } from "@/components/Chrome";
import { concepts, variants, recordings, districts, divisions, districtVoiceCount } from "@/lib/data";

export default function Home() {
  const lit = districts.filter(d => districtVoiceCount(d.id) > 0).length;
  const endangered = variants.filter(v => v.endangered);
  return (
    <div className="flex flex-col gap-8">
      <section className="relative">
        <VillageHero />
        <div className="card -mt-10 mx-2 sm:mx-8 relative">
          <h1 className="serifbn text-3xl sm:text-5xl">হারানো শব্দ</h1>
          <p className="mt-2 text-lg opacity-90">একই কথা, পাড়ায় পাড়ায় আলাদা শব্দ — দাদা-দাদির কণ্ঠে বাঁচিয়ে রাখি বাংলাদেশের মুখের ভাষা। লগইন ছাড়াই শুনুন, রেকর্ড করুন, ভোট দিন।</p>
          <p className="flex gap-2 mt-4 flex-wrap">
            <span className="badge">{divisions.length} বিভাগ</span><span className="badge">{districts.length} জেলা</span>
            <span className="badge">{lit} জেলায় কণ্ঠ জ্বলছে</span><span className="badge">✨ {endangered.length} বিপন্ন শব্দ</span>
          </p>
          <div className="flex gap-3 mt-5 flex-wrap">
            <Link className="btn" href="/record">🎙️ কণ্ঠ দিন</Link>
            <Link className="btn btn-green" href="/map">🗺️ মানচিত্রে ঘুরুন</Link>
            <Link className="btn btn-ghost" href="/game">🎲 আন্দাজ করো কোন জেলা</Link>
          </div>
          <div className="mt-5"><SearchBox /></div>
        </div>
      </section>
      <DemoNotice />
      <section>
        <h2 className="serifbn text-2xl mb-3">🗺️ কণ্ঠের মানচিত্র</h2>
        <BdMap />
      </section>
      <section>
        <h2 className="serifbn text-2xl mb-3">📖 শব্দের ধারণা</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {concepts.map(c => (
            <Link key={c.id} href={`/concept/${c.id}`} className="card no-underline" style={{color:"var(--cream)"}}>
              <h3 className="serifbn text-2xl">{c.textBn}</h3>
              <p className="opacity-75">{c.textEn} · {c.category}</p>
              <p className="mt-2">{variants.filter(v=>v.conceptId===c.id).map(v=>v.wordBn).join(" · ")}</p>
              {c.isDemo && <span className="badge mt-2">ডেমো</span>}
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2 className="serifbn text-2xl mb-3">✨ বিপন্ন শব্দ — জোনাকির মতো জ্বলছে</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {recordings.filter(r => endangered.some(v => v.id === r.variantId)).map(r =>
            <VoiceCard key={r.id} recording={r} variant={variants.find(v => v.id === r.variantId)} />)}
        </div>
      </section>
      <section className="card">
        <h2 className="serifbn text-2xl">🌳 বটগাছ আর প্রথম কণ্ঠ</h2>
        <p className="mt-2 opacity-90">প্রতিটি জেলার বটগাছ বড় হয় কণ্ঠ জমলে। যে জেলায় এখনো কণ্ঠ নেই, সেটি অন্ধকার — প্রথম কণ্ঠদাতার নামে জ্বলে ওঠে। আপনার জেলা অন্ধকার হলে প্রথম আলোটা আপনিই জ্বালান।</p>
        <Link className="btn mt-4" href="/record">প্রথম কণ্ঠ দিন</Link>
      </section>
    </div>
  );
}
