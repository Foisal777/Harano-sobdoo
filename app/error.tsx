"use client";
import Link from "next/link";

/**
 * App Router error boundary — যেকোনো route-এর runtime error এখানে ধরা হয়।
 * ব্যবহারকারীকে বাংলায় বন্ধুত্বপূর্ণ বার্তা + আবার চেষ্টার সুযোগ দেয়।
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="card text-center py-16 max-w-xl mx-auto" role="alert">
      <p className="text-6xl" aria-hidden>
        🏮
      </p>
      <h1 className="serifbn text-3xl mt-4">হারিকেনটা নিভে গেছে</h1>
      <p className="opacity-85 mt-3">
        কোনো একটা সমস্যা হয়ে গেছে — আপনার তথ্য হারায়নি, শুধু পাতাটা তৈরি করা যায়নি।
      </p>
      {error?.digest && (
        <p className="text-xs opacity-50 mt-2 font-mono">কোড: {error.digest}</p>
      )}
      <div className="flex gap-3 justify-center flex-wrap mt-6">
        <button className="btn" onClick={reset}>
          🔁 আবার চেষ্টা করুন
        </button>
        <Link className="btn btn-ghost" href="/">
          🏠 বাড়ি ফিরুন
        </Link>
      </div>
    </div>
  );
}
