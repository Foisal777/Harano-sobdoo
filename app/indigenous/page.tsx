import Link from "next/link";
import { indigenousLanguages } from "@/lib/data";
export default function IndigenousPage() {
  return <div className="flex flex-col gap-5">
    <h1 className="serifbn text-3xl">🌿 আদিবাসী ভাষা</h1>
    <p className="opacity-85">এগুলো আলাদা <strong>ভাষা</strong> — উপভাষা নয়। প্রতিটি ভাষার কণ্ঠ সেই ভাষার মানুষের মুখেই সংরক্ষিত হোক।</p>
    <div className="grid md:grid-cols-2 gap-4">
      {indigenousLanguages.map(l=><article key={l.id} className="card">
        <h2 className="serifbn text-2xl">{l.nameBn}</h2><p className="opacity-75">{l.nameEn} · {l.regionBn}</p>
        <p className="mt-2">{l.noteBn}</p>
        <Link className="btn btn-ghost mt-4" href="/record">এই ভাষার কণ্ঠ দিন</Link></article>)}
    </div>
  </div>;
}
