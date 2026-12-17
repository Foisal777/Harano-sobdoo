import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card text-center py-14 max-w-2xl mx-auto reveal">
      <p className="text-6xl" aria-hidden>
        🏮
      </p>
      <p className="eyebrow mt-4">৪০৪</p>
      <h1 className="serifbn text-3xl sm:text-4xl mt-1">এই পথটা গ্রামে নেই</h1>
      <p className="opacity-85 mt-3 max-w-md mx-auto">
        যে পৃষ্ঠাটা খুঁজছেন তা হয়তো সরিয়ে ফেলা হয়েছে, কিংবা ঠিকানাটা একটু ভুল লেখা।
        নিচের যেকোনো পথ ধরে হাঁটুন।
      </p>
      <div className="flex gap-3 justify-center flex-wrap mt-6">
        <Link className="btn" href="/">🏠 বাড়ি ফিরুন</Link>
        <Link className="btn btn-ghost" href="/map">🗺️ মানচিত্র</Link>
        <Link className="btn btn-ghost" href="/record">🎙️ কণ্ঠ দিন</Link>
        <Link className="btn btn-ghost" href="/leaderboard">🏆 লিডারবোর্ড</Link>
      </div>
      <div className="mt-8 pt-6" style={{borderTop:"1px solid rgba(246,236,217,.14)"}}>
        <p className="eyebrow mb-3">জনপ্রিয় পথ</p>
        <div className="flex gap-2 justify-center flex-wrap">
          <Link className="chip no-underline" href="/courtyard/sylhet">🏮 সিলেটের উঠান</Link>
          <Link className="chip no-underline" href="/concept/pani">📖 “পানি” ধারণা</Link>
          <Link className="chip no-underline" href="/game">🎲 খেলা</Link>
          <Link className="chip no-underline" href="/compare">⚖️ তুলনা</Link>
        </div>
      </div>
    </div>
  );
}
