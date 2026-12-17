import Link from "next/link";
export default function NotFound() {
  return <div className="card text-center py-16"><p className="text-6xl">🏮</p><h1 className="serifbn text-3xl mt-4">৪০৪ — এই পথটা গ্রামে নেই</h1>
  <p className="opacity-80 mt-2">যে পৃষ্ঠা খুঁজছেন তা পাওয়া যায়নি।</p><Link className="btn mt-6" href="/">বাড়ি ফিরুন</Link></div>;
}
