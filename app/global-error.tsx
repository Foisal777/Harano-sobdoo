"use client";

/**
 * Root layout-এর চূড়ান্ত error boundary — <html>/<body> নিজেই ক্ষতিগ্রস্ত
 * হলে ব্যবহার হয়, তাই এখানে নিজস্ব html/body রাখা বাধ্যতামূলক।
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="bn">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "linear-gradient(180deg,#0d1126,#141a33)",
          color: "#f6ecd9",
          fontFamily: "'Hind Siliguri',system-ui,sans-serif",
          textAlign: "center",
          padding: 24,
        }}
      >
        <div>
          <p style={{ fontSize: 64, margin: 0 }} aria-hidden>
            🏮
          </p>
          <h1 style={{ fontFamily: "'Noto Serif Bengali',serif", fontSize: 32, margin: "16px 0 8px" }}>
            হারানো শব্দ এখন বন্ধ
          </h1>
          <p style={{ opacity: 0.85, maxWidth: 460, margin: "0 auto" }}>
            সার্ভারে একটা সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন — আপনার সংরক্ষিত তথ্যে কোনো ক্ষতি হয়নি।
          </p>
          {error?.digest && (
            <p style={{ opacity: 0.45, fontSize: 12, marginTop: 10, fontFamily: "monospace" }}>
              কোড: {error.digest}
            </p>
          )}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            <button
              onClick={reset}
              style={{
                minHeight: 48, padding: "10px 22px", borderRadius: 999, border: "none", cursor: "pointer",
                fontWeight: 700, background: "linear-gradient(180deg,#f4c46a,#e8a33d)", color: "#241703",
              }}
            >
              🔁 আবার চেষ্টা করুন
            </button>
            {/* root layout-ই ক্ষতিগ্রস্ত হতে পারে — router নয়, সরাসরি পুনরায় লোড নিরাপদ */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- ইচ্ছাকৃত full reload */}
            <a
              href="/"
              style={{
                minHeight: 48, padding: "10px 22px", borderRadius: 999, display: "inline-flex", alignItems: "center",
                border: "1px solid rgba(246,236,217,.4)", color: "#f6ecd9", textDecoration: "none", fontWeight: 700,
              }}
            >
              🏠 বাড়ি ফিরুন
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
